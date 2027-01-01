import type { EntryState, EntryStates } from '@ez4/state';

import { deepEqual, equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { planSteps } from '@ez4/state';

import { combineScopedStates, getScopedEntryId, getUnscopedEntryId, restoreScopedState } from '../src/deploy/scope';
import { getDefinitionsObject } from '../src/utils/definitions';

const makeEntry = (entryId: string, dependencies: string[] = [], connections?: string[]) => ({
  type: 'test',
  parameters: {},
  entryName: entryId,
  dependencies,
  connections,
  entryId
});

describe('deploy scope', () => {
  it('assert :: normalizes scoped and unscoped entry identifiers', () => {
    equal(getScopedEntryId('project-a', 'resourceA'), 'project-a:resourceA');
    equal(getUnscopedEntryId('project-a:resourceA'), 'resourceA');
    equal(getUnscopedEntryId('resourceA'), 'resourceA');
  });

  it('assert :: normalizes scoped definition identifiers', () => {
    const entryId = '585e8eaac4e3458346f85dc56a864656';
    const scopedEntryId = `project-a:${entryId}`;

    const entry: EntryState = {
      ...makeEntry(scopedEntryId),
      result: {
        secretArn: 'arn:secret'
      }
    };

    const definitions = getDefinitionsObject([entry]);

    deepEqual(definitions, {
      [`__EZ4_${entryId.toUpperCase()}_SECRET_ARN`]: '"arn:secret"'
    });
  });

  it('assert :: preserves colons in unscoped definition identifiers', () => {
    const entryId = 'project-a:resource:part';
    const entry: EntryState = {
      ...makeEntry(entryId),
      result: {
        secretArn: 'arn:secret'
      }
    };

    const definitions = getDefinitionsObject([entry]);

    deepEqual(definitions, {
      __EZ4_RESOURCEPART_SECRET_ARN: '"arn:secret"'
    });
  });

  it('assert :: orders matching entries across deployments', async () => {
    const projectA: EntryStates = {
      resourceA: makeEntry('resourceA')
    };

    const projectB: EntryStates = {
      resourceA: makeEntry('resourceA'),
      resourceB: makeEntry('resourceB', ['resourceA'])
    };

    const projectC: EntryStates = {
      resourceA: makeEntry('resourceA')
    };

    const { newState } = combineScopedStates([
      { scope: 'project-b', references: ['project-a'], newState: projectB, oldState: {} },
      { scope: 'project-a', references: [], newState: projectA, oldState: {} },
      { scope: 'project-c', references: ['project-a'], newState: projectC, oldState: {} }
    ]);

    deepEqual(newState['project-b:resourceA']?.dependencies, ['project-a:resourceA']);
    deepEqual(newState['project-b:resourceB']?.dependencies, ['project-b:resourceA']);
    deepEqual(newState['project-c:resourceA']?.dependencies, ['project-a:resourceA']);

    const handler = {
      equals: () => true,
      create: () => undefined,
      replace: () => undefined,
      preview: () => undefined,
      update: () => undefined,
      rollout: () => undefined,
      cleanup: () => undefined,
      delete: () => undefined
    };

    const steps = await planSteps(newState, undefined, {
      handlers: {
        test: handler
      }
    });

    const orders = Object.fromEntries(steps.map(({ entryId, order }) => [entryId, order]));

    equal(orders['project-a:resourceA'], 0);
    equal(orders['project-b:resourceA'], 1);
    equal(orders['project-c:resourceA'], 1);
    equal(orders['project-b:resourceB'], 2);
  });

  it('assert:: restores the applied state without synthetic dependencies', () => {
    const candidate = makeEntry('resourceA');

    const scopedOldEntry = {
      ...candidate,
      entryId: 'project-b:resourceA',
      dependencies: ['project-a:resourceA', 'project-b:resourceB'],
      connections: ['project-a:connection', 'project-b:connection'],
      partial: true,
      parameters: {
        version: 'old'
      }
    };

    const result: EntryStates = {
      [scopedOldEntry.entryId]: scopedOldEntry
    };

    const restored = restoreScopedState(
      result,
      'project-b',
      {
        resourceA: candidate
      },
      {}
    );

    equal(restored.resourceA?.parameters, scopedOldEntry.parameters);
    equal(restored.resourceA?.partial, true);

    deepEqual(restored.resourceA?.dependencies, ['resourceB']);
    deepEqual(restored.resourceA?.connections, ['connection']);
  });

  it('assert :: preserves failed deletions from old state', () => {
    const oldEntry = {
      ...makeEntry('resourceA'),
      entryId: 'project-a:resourceA'
    };

    const result: EntryStates = {
      [oldEntry.entryId]: oldEntry
    };

    const oldState: EntryStates = {
      resourceA: makeEntry('resourceA')
    };

    const restored = restoreScopedState(result, 'project-a', {}, oldState);

    deepEqual(restored.resourceA, makeEntry('resourceA'));
  });

  it('assert :: ignores cross-deployment dependencies absent from the state phase', () => {
    const projectA: EntryStates = {
      resourceA: makeEntry('resourceA')
    };

    const projectB: EntryStates = {
      resourceA: makeEntry('resourceA')
    };

    const { newState, oldState } = combineScopedStates([
      { scope: 'project-a', references: [], newState: {}, oldState: projectA },
      { scope: 'project-b', references: ['project-a'], newState: projectB, oldState: projectB }
    ]);

    deepEqual(newState['project-b:resourceA']?.dependencies, []);
    deepEqual(oldState['project-b:resourceA']?.dependencies, ['project-a:resourceA']);
  });
});
