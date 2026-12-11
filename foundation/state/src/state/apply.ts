import type { StepContext, StepHandlers, StepState } from '../types/step';
import type { EntryState, EntryStates, EntryTypes } from '../types/entry';
import type { Warning } from '../types/warning';

import { Tasks } from '@ez4/utils';

import { getEntry, getEntryDependencies, getEntryConnections, getEntryDependents } from './entry';
import { HandlerNotFoundError, EntriesNotFoundError, SkipEntryDeletionError, SkipFailedEntryDependencyError } from './errors';
import { StepAction } from './step';

export type ApplyOptions<E extends EntryState> = {
  /**
   * Specify a function to be invoked every time a step completes.
   */
  onProgress?: (applied: number, total: number) => void;

  /**
   * All the step handlers mapped by type.
   */
  handlers: StepHandlers<E>;

  /**
   * Number of changes processed at the same time.
   * Default is `5`
   */
  concurrency?: number;

  /**
   * Determines whether or not the apply is forced.
   */
  force?: boolean;
};

export type ApplyResult<E extends EntryState = EntryState> = {
  result: EntryStates<E>;
  warnings: Warning[];
  errors: Error[];
};

export const applySteps = async <E extends EntryState>(
  stepList: StepState[],
  newEntries: EntryStates<E> | undefined,
  oldEntries: EntryStates<E> | undefined,
  options: ApplyOptions<E>
): Promise<ApplyResult<E>> => {
  if (!newEntries && !oldEntries) {
    throw new EntriesNotFoundError();
  }

  const { handlers, onProgress, concurrency = 5, force = false } = options;

  const allNewEntries = { ...newEntries };
  const allOldEntries = { ...oldEntries };

  const deletableCache: Record<string, Promise<boolean> | undefined> = {};
  const performedActions: Record<string, StepAction | undefined> = {};

  const succeededEntries: EntryStates<E> = {};
  const failedEntries: EntryStates<E> = {};

  const warningList: Warning[] = [];
  const errorList: Error[] = [];

  let stepsFinished = 0;

  const findPendingByOrder = (stepList: StepState[], order: number) => {
    return stepList.filter((step) => step.order === order);
  };

  for (let order = 0; ; order++) {
    const nextSteps = findPendingByOrder(stepList, order);

    if (!nextSteps.length) {
      break;
    }

    const stepTasks = nextSteps.map((entry) => () => {
      return applyPendingStep(
        entry,
        allNewEntries,
        allOldEntries,
        succeededEntries,
        failedEntries,
        performedActions,
        deletableCache,
        handlers,
        force
      );
    });

    const stepResults = await Tasks.run(stepTasks, {
      onProgress: () => onProgress?.(++stepsFinished, stepList.length),
      concurrency
    });

    for (const [entry, issues] of stepResults) {
      if (entry) {
        allNewEntries[entry.entryId] = entry;

        if (!(issues instanceof Error)) {
          succeededEntries[entry.entryId] = entry;
        } else {
          delete succeededEntries[entry.entryId];
          failedEntries[entry.entryId] = entry;
        }
      }

      if (issues) {
        if (issues instanceof Array) {
          warningList.push(...issues);
        } else {
          errorList.push(issues);
        }
      }
    }
  }

  return {
    errors: errorList,
    warnings: warningList,
    result: removeDanglingReferences({
      ...succeededEntries,
      ...failedEntries
    })
  };
};

const removeDanglingReferences = <E extends EntryState>(entries: EntryStates<E>) => {
  const result: EntryStates<E> = {};

  for (const entryId in entries) {
    const entry = entries[entryId];

    if (!entry) {
      continue;
    }

    const { dependencies, connections } = entry;

    result[entryId] = {
      ...entry,
      dependencies: dependencies.filter((dependencyId) => !!entries[dependencyId]),
      ...(connections && {
        connections: connections?.filter((connectionId) => !!entries[connectionId])
      })
    };
  }

  return result;
};

const applyPendingStep = async <E extends EntryState<T>, T extends string>(
  step: StepState,
  newEntries: EntryStates<E>,
  oldEntries: EntryStates<E>,
  succeededEntries: EntryStates<E>,
  failedEntries: EntryStates<E>,
  performedActions: Record<string, StepAction | undefined>,
  deletableCache: Record<string, Promise<boolean> | undefined>,
  handlers: StepHandlers<E>,
  force: boolean
): Promise<[E | undefined] | [E | undefined, Error] | [E | undefined, Warning[]]> => {
  const { action, entryId } = step;

  const warnings: Warning[] = [];

  const candidate = getEntry(action !== StepAction.Delete ? newEntries : oldEntries, entryId);
  const handler = getEntryHandler(handlers, candidate);

  const getException = (error: unknown) => {
    return error instanceof Error ? error : new Error(`${error}`);
  };

  try {
    switch (action) {
      case StepAction.Create: {
        const entry = { ...candidate };

        if (!checkAllSucceeded(entry.dependencies, succeededEntries)) {
          throw new SkipFailedEntryDependencyError(entry.entryName);
        }

        const context = getStepContext(force, handlers, deletableCache, succeededEntries, newEntries, warnings, entry);
        const result = await handler.create(entry, context);

        if (result) {
          performedActions[entryId] = action;
          entry.result = result;
        }

        if (warnings.length) {
          return [entry, warnings];
        }

        return [entry];
      }

      case StepAction.Replace: {
        const entry = { ...candidate };

        if (!checkAllSucceeded(entry.dependencies, succeededEntries)) {
          throw new SkipFailedEntryDependencyError(entry.entryName);
        }

        const context = getStepContext(force, handlers, deletableCache, succeededEntries, newEntries, warnings, entry);
        const result = await handler.replace(entry, getEntry(oldEntries, entryId), context);

        if (result) {
          performedActions[entryId] = action;
          entry.result = result;
        }

        if (warnings.length) {
          return [entry, warnings];
        }

        return [entry];
      }

      case StepAction.Update: {
        if (!force && (!step.preview || step.preview.counts <= 0)) {
          return [getEntry(oldEntries, entryId)];
        }

        const entry = { ...candidate };

        if (!checkAllSucceeded(entry.dependencies, succeededEntries)) {
          throw new SkipFailedEntryDependencyError(entry.entryName);
        }

        const current = getEntry(oldEntries, entryId);
        const context = getStepContext(force, handlers, deletableCache, succeededEntries, newEntries, warnings, entry);
        const result = await handler.update(entry, current, context);

        if (result) {
          performedActions[entryId] = action;
          entry.result = result;
        }

        if (warnings.length) {
          entry.partial = true;

          return [entry, warnings];
        }

        return [entry];
      }

      case StepAction.Rollout: {
        const lastAction = performedActions[entryId];
        const entry = succeededEntries[entryId];

        if (!entry || lastAction !== StepAction.Update) {
          return [undefined];
        }

        try {
          if (!checkAllSucceeded(entry.dependencies, succeededEntries)) {
            throw new SkipFailedEntryDependencyError(entry.entryName);
          }

          const current = getEntry(oldEntries, entryId);
          const context = getStepContext(force, handlers, deletableCache, succeededEntries, newEntries, warnings, entry);
          const result = await handler.rollout(entry, current, context);

          if (result) {
            performedActions[entryId] = action;
            entry.result = result;
          }

          if (warnings.length) {
            entry.partial = true;

            return [entry, warnings];
          }

          return [entry];
        } catch (error) {
          const entryError = getException(error);
          entry.partial = true;

          return [entry, entryError];
        }
      }

      case StepAction.Cleanup: {
        const lastAction = performedActions[entryId];
        const entry = succeededEntries[entryId];

        if (!entry || lastAction !== StepAction.Rollout) {
          return [undefined];
        }

        try {
          if (!checkAllSucceeded(entry.dependencies, succeededEntries)) {
            throw new SkipFailedEntryDependencyError(entry.entryName);
          }

          const current = getEntry(oldEntries, entryId);
          const context = getStepContext(force, handlers, deletableCache, succeededEntries, newEntries, warnings, entry);
          const result = await handler.cleanup(entry, current, context);

          if (warnings.length) {
            entry.partial = true;

            return [entry, warnings];
          }

          if (result) {
            performedActions[entryId] = action;
            entry.result = result;
          }

          return [entry];
        } catch (error) {
          const entryError = getException(error);
          entry.partial = true;

          return [entry, entryError];
        }
      }

      case StepAction.Delete: {
        const entry = { ...candidate };

        if (checkAnyFailed(entry, oldEntries, failedEntries)) {
          throw new SkipEntryDeletionError(entry.entryName);
        }

        const context = getStepContext(force, handlers, deletableCache, oldEntries, oldEntries, warnings, entry);

        await handler.delete(entry, context);

        performedActions[entryId] = action;

        if (warnings.length > 0) {
          entry.connections = undefined;

          return [entry, warnings];
        }
      }
    }
  } catch (error) {
    const entryError = getException(error);
    const oldEntry = oldEntries[entryId];

    return [oldEntry, entryError];
  }

  return [undefined];
};

const checkAnyFailed = <E extends EntryState>(entry: E, entries: EntryStates<E>, failedEntries: EntryStates<E>): boolean => {
  return getEntryDependents(entries, entry).some((dependent): boolean => {
    if (failedEntries[dependent.entryId]) {
      return true;
    }

    return checkAnyFailed(dependent, entries, failedEntries);
  });
};

const checkAllSucceeded = <E extends EntryState<T>, T extends string>(dependencies: string[], succeededEntries: EntryStates<E>) => {
  return dependencies.every((dependencyId): boolean => {
    const entry = succeededEntries[dependencyId];

    if (entry) {
      return checkAllSucceeded(entry.dependencies, succeededEntries);
    }

    return false;
  });
};

const getEntryHandler = <E extends EntryState<T>, T extends string>(handlers: StepHandlers<E>, entry: E) => {
  const handler = handlers[entry.type];

  if (!handler) {
    throw new HandlerNotFoundError(entry.type, entry.entryName);
  }

  return handler;
};

const getStepContext = <E extends EntryState<T>, T extends string>(
  force: boolean,
  handlers: StepHandlers<E>,
  deletableCache: Record<string, Promise<boolean> | undefined>,
  processedEntries: EntryStates<E>,
  completedEntries: EntryStates<E>,
  warnings: Warning[],
  entry: E
): StepContext => {
  const context: StepContext = {
    force,
    addWarning: (message: string) => {
      warnings.push({ message });
    },
    getDependencies: <T extends EntryState>(type?: EntryTypes<T>) => {
      return getEntryDependencies<T>(processedEntries, entry, type);
    },
    getConnections: <T extends EntryState>(type?: EntryTypes<T>) => {
      return getEntryConnections<T>(completedEntries, entry, type);
    },
    getDependents: <T extends EntryState>(type?: EntryTypes<T>) => {
      return getEntryDependents<T>(completedEntries, entry, type);
    },
    canDelete: (entry) => {
      const result = deletableCache[entry.entryId];

      if (result) {
        return result;
      }

      const current = entry as unknown as E;

      const entryContext = getStepContext(force, handlers, deletableCache, processedEntries, completedEntries, warnings, current);
      const entryHandler = getEntryHandler(handlers, current);
      const entryResult = Promise.resolve(entryHandler.deletable?.(current, entryContext) ?? true);

      deletableCache[entry.entryId] = entryResult;

      return entryResult;
    }
  };

  return context;
};
