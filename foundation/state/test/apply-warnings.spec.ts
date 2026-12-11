import type { EntryStates, StepHandlers } from '@ez4/state';
import type { TestEntryState } from './common/entry';

import { planSteps, applySteps } from '@ez4/state';
import { ok, equal, deepEqual } from 'node:assert/strict';
import { describe, it, mock } from 'node:test';

import { commonStepHandler } from './common/handler';
import { TestEntryType } from './common/entry';

const baseState: EntryStates<TestEntryState> = {
  entryA: {
    type: TestEntryType.A,
    entryId: 'entryA',
    entryName: 'entryA',
    dependencies: [],
    parameters: {}
  }
};

describe('apply warnings tests', () => {
  it('assert :: update warning', async () => {
    const rolloutHandler = mock.fn(commonStepHandler.rollout);
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        update: (candidate, current, context) => {
          context.addWarning('update incomplete');
          return commonStepHandler.update(candidate, current, context);
        },
        rollout: rolloutHandler,
        cleanup: cleanupHandler
      }
    };

    const newState = { ...baseState };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, warnings, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(rolloutHandler.mock.callCount(), 1);
    equal(cleanupHandler.mock.callCount(), 1);

    deepEqual(result.entryA?.result, { type: 'cleaned' });
    ok(result.entryA?.partial);

    deepEqual(warnings, [{ message: 'update incomplete' }]);

    equal(errors.length, 0);
  });

  it('assert :: rollout warning', async () => {
    ok(baseState.entryA);

    const unrelatedDeleteHandler = mock.fn(commonStepHandler.delete);
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        rollout: (candidate, current, context) => {
          context.addWarning('rollout incomplete');
          return commonStepHandler.rollout(candidate, current, context);
        },
        cleanup: cleanupHandler
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        delete: unrelatedDeleteHandler
      }
    };

    const oldState = {
      ...baseState,
      entryB: {
        type: TestEntryType.B,
        entryId: 'entryB',
        entryName: 'entryB',
        dependencies: [],
        parameters: {}
      }
    };

    const newState = {
      ...baseState,
      entryA: {
        ...baseState.entryA,
        connections: ['entryB']
      }
    };

    const steps = await planSteps(newState, oldState, { handlers });

    const { result, warnings, errors } = await applySteps(steps, newState, oldState, { handlers });

    equal(cleanupHandler.mock.callCount(), 1);
    equal(unrelatedDeleteHandler.mock.callCount(), 1);

    equal(result.entryB, undefined);
    deepEqual(result.entryA?.connections, []);
    ok(result.entryA?.partial);

    deepEqual(warnings, [{ message: 'rollout incomplete' }]);

    equal(errors.length, 0);
  });

  it('assert :: cleanup warning', async () => {
    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        cleanup: (candidate, current, context) => {
          context.addWarning('cleanup incomplete');
          return commonStepHandler.cleanup(candidate, current, context);
        }
      }
    };

    const newState = { ...baseState };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, warnings, errors } = await applySteps(steps, newState, baseState, { handlers });

    deepEqual(result.entryA?.result, { type: 'rolled-out' });
    ok(result.entryA?.partial);

    deepEqual(warnings, [{ message: 'cleanup incomplete' }]);

    equal(errors.length, 0);
  });

  it('assert :: delete warning', async () => {
    const deleteHandler = mock.fn(commonStepHandler.delete);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        delete: deleteHandler
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        delete: (_candidate, context) => {
          context.addWarning('deletion denied');
        }
      }
    };

    const oldState: EntryStates<TestEntryState> = {
      ...baseState,
      entryB: {
        type: TestEntryType.B,
        entryId: 'entryB',
        entryName: 'entryB',
        dependencies: ['entryA'],
        parameters: {}
      }
    };

    const steps = await planSteps(undefined, oldState, { handlers });

    const { result, warnings, errors } = await applySteps(steps, undefined, oldState, { handlers });

    equal(deleteHandler.mock.callCount(), 1);

    equal(result.entryA, undefined);
    deepEqual(result.entryB?.dependencies, []);

    deepEqual(warnings, [{ message: 'deletion denied' }]);

    equal(errors.length, 0);

    const retrySteps = await planSteps(undefined, result, { handlers });

    equal(retrySteps.length, 1);
    equal(retrySteps[0]?.entryId, 'entryB');
  });
});
