import type { EntryState, EntryStates } from '@ez4/state';

import { arrayUnique } from '@ez4/utils';

export type ScopedDeploymentPlan = {
  references: string[];
  newState: EntryStates;
  oldState: EntryStates;
  scope: string;
};

export const combineScopedStates = (plans: ScopedDeploymentPlan[]) => {
  const newState: EntryStates = {};
  const oldState: EntryStates = {};

  for (const plan of plans) {
    combineStateEntries(newState, plan.newState, plan.scope);
    combineStateEntries(oldState, plan.oldState, plan.scope);
  }

  for (const plan of plans) {
    connectStateReferences(newState, plan.newState, plan.scope, plan.references);
    connectStateReferences(oldState, plan.oldState, plan.scope, plan.references);
  }

  return {
    newState,
    oldState
  };
};

export const restoreScopedState = (state: EntryStates, scope: string, newState: EntryStates, oldState: EntryStates) => {
  const projectState: EntryStates = {};
  const scopePrefix = `${scope}:`;

  for (const entryId of arrayUnique([...Object.keys(newState), ...Object.keys(oldState)])) {
    const entry = state[getScopedEntryId(scope, entryId)];

    if (entry) {
      projectState[entryId] = {
        ...entry,
        entryId,
        dependencies: entry.dependencies
          .filter((dependencyId) => dependencyId.startsWith(scopePrefix))
          .map((dependencyId) => dependencyId.slice(scopePrefix.length)),
        connections: entry.connections
          ?.filter((connectionId) => connectionId.startsWith(scopePrefix))
          .map((connectionId) => connectionId.slice(scopePrefix.length))
      };
    }
  }

  return projectState;
};

export const getScopedEntryId = (scope: string, entryId: string) => {
  return `${scope}:${entryId}`;
};

export const getUnscopedEntryId = (entryId: string) => {
  const scopeIndex = entryId.indexOf(':');

  if (scopeIndex > -1) {
    return entryId.slice(scopeIndex + 1);
  }

  return entryId;
};

const combineStateEntries = (target: EntryStates, source: EntryStates, scope: string) => {
  for (const entryId in source) {
    const candidate = source[entryId];

    if (candidate) {
      target[getScopedEntryId(scope, entryId)] = scopeEntry(candidate, scope);
    }
  }
};

const connectStateReferences = (target: EntryStates, source: EntryStates, scope: string, references: string[]) => {
  for (const entryId in source) {
    const entry = target[getScopedEntryId(scope, entryId)];

    if (entry) {
      const dependencies = references
        .map((reference) => getScopedEntryId(reference, entryId))
        .filter((dependencyId) => !!target[dependencyId]);

      entry.dependencies = arrayUnique([...entry.dependencies, ...dependencies]);
    }
  }
};

const scopeEntry = (entry: EntryState, scope: string): EntryState => {
  return {
    ...entry,
    entryId: getScopedEntryId(scope, entry.entryId),
    dependencies: entry.dependencies.map((entryId) => getScopedEntryId(scope, entryId)),
    connections: entry.connections?.map((entryId) => getScopedEntryId(scope, entryId))
  };
};
