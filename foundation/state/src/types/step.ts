import type { ObjectComparison } from '@ez4/utils';
import type { StepAction } from '../state/step';

import type { EntryState } from './entry';

/**
 * A step state that contains an action to perform.
 */
export type StepState = {
  action: StepAction;
  preview?: ObjectComparison;
  entryId: string;
  order: number;
};

/**
 * A step result after performing an action.
 */
export type StepResult = Record<string, any> | undefined;

/**
 * Options containing flags for the step.
 */
export type StepOptions = {
  /**
   * Determines whether the current action has the `force` option enabled.
   */
  force: boolean;
};

/**
 * Context containing helper methods for the step.
 */
export type StepContext = {
  /**
   * Determines whether the current action has the `force` option enabled.
   */
  force: boolean;

  /**
   * Get all dependencies from the current step entry, if a `type` is given
   * the resulting list is filtered by entry type.
   *
   * @param type Optional filter type.
   * @returns Returns a list containing all matching entry dependencies.
   */
  getDependencies: <E extends EntryState>(type?: E['type']) => E[];

  /**
   * Get all dependents from the current step entry, if a `type` is given
   * the resulting list is filtered by entry type.
   *
   * @param type Optional filter type.
   * @returns Returns a list containing all matching entry dependents.
   */
  getDependents: <E extends EntryState>(type?: E['type']) => E[];

  /**
   * Get all connections from the current step entry, if a `type` is given
   * the resulting list is filtered by entry type.
   *
   * @param type Optional filter type.
   * @returns Returns a list containing all matching entry connections.
   */
  getConnections: <E extends EntryState>(type?: E['type']) => E[];

  /**
   * Determine whether the given entry can currently be deleted.
   *
   * @param entry Entry to validate.
   * @returns Returns `true` when deletion is allowed or `false` otherwise.
   */
  canDelete: <E extends EntryState>(entry: E) => boolean | Promise<boolean>;

  /**
   * Add a warning message to the current step.
   *
   * @param message Warning message.
   */
  addWarning: (message: string) => void;
};

/**
 * A step handler containing a function for each action supported.
 */
export type StepHandler<E extends EntryState = EntryState> = {
  /**
   * Handle entry comparison.
   * @param candidate Candidate entry.
   * @param current Current entry.
   * @returns Must returns `true` when candidate and current are the same or `false` otherwise.
   */
  equals: (candidate: Readonly<E>, current: Readonly<E>) => boolean | Promise<boolean>;

  /**
   * Handle entry creation.
   * @param candidate Candidate entry.
   * @param context Action context.
   * @returns Must returns the resulting state of the create action.
   */
  create: (candidate: Readonly<E>, context: StepContext) => StepResult | Promise<StepResult>;

  /**
   * Handle entry replacement.
   * @param candidate Candidate entry.
   * @param current Current entry.
   * @param context Action context.
   * @returns Must returns the resulting state of the replace action.
   */
  replace: (candidate: Readonly<E>, current: Readonly<E>, context: StepContext) => StepResult | Promise<StepResult>;

  /**
   * Handle entry preview.
   * @param candidate Candidate entry.
   * @param current Current entry.
   * @param options Action options.
   * @returns Must returns the comparison object from the preview action.
   */
  preview: (
    candidate: Readonly<E>,
    current: Readonly<E>,
    options: StepOptions
  ) => ObjectComparison | undefined | Promise<ObjectComparison | undefined>;

  /**
   * Validate whether the entry can currently be deleted.
   *
   * @param current Current entry.
   * @param context Action context.
   * @returns Returns `true` when deletion is allowed or `false` otherwise.
   */
  deletable?: (current: Readonly<E>, context: StepContext) => boolean | Promise<boolean>;

  /**
   * Handle entry updates.
   * @param candidate Candidate entry.
   * @param current Current entry.
   * @param context Action context.
   * @returns Must returns the resulting state of the update action.
   */
  update: (candidate: Readonly<E>, current: Readonly<E>, context: StepContext) => StepResult | Promise<StepResult>;

  /**
   * Handle an update rollout after all regular steps have completed.
   * @param candidate Candidate entry.
   * @param current Current entry.
   * @param context Action context.
   * @returns Returns the resulting state and runs cleanup when defined.
   */
  rollout: (candidate: Readonly<E>, current: Readonly<E>, context: StepContext) => StepResult | Promise<StepResult>;

  /**
   * Handle cleanup after a successful rollout.
   * @param candidate Candidate entry.
   * @param current Current entry.
   * @param context Action context.
   * @returns Returns the resulting state when cleanup updates it.
   */
  cleanup: (candidate: Readonly<E>, current: Readonly<E>, context: StepContext) => StepResult | Promise<StepResult>;

  /**
   * Handle entry deletion.
   * @param candidate Candidate entry.
   * @param context Action context.
   * @returns Must returns the resulting state of the delete action.
   */
  delete: (candidate: Readonly<E>, context: StepContext) => void | Promise<void>;
};

/**
 * A map of step handlers.
 */
export type StepHandlers<E extends EntryState = EntryState> = {
  [T in E['type']]: StepHandler<E & { type: T }>;
};
