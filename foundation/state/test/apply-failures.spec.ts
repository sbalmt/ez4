import type { EntryStates, StepHandlers } from '@ez4/state';
import type { TestEntryState } from './common/entry';

import { planSteps, applySteps, SkipEntryDeletionError, SkipFailedEntryDependencyError } from '@ez4/state';
import { ok, equal, deepEqual, notEqual } from 'node:assert/strict';
import { describe, it, mock } from 'node:test';

import { commonStepHandler } from './common/handler';
import { TestEntryType } from './common/entry';
import { TestError } from './common/errors';

const baseState: EntryStates<TestEntryState> = {
  entryA: {
    type: TestEntryType.A,
    entryId: 'entryA',
    entryName: 'entryA',
    dependencies: [],
    parameters: {}
  }
};

describe('apply failures tests', () => {
  it('assert :: update failure', async () => {
    const updateHandler = mock.fn(() => {
      throw new TestError();
    });

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        update: updateHandler
      }
    };

    const newState = { ...baseState };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(updateHandler.mock.callCount(), 1);

    notEqual(result.entryA?.result, { type: 'updated' });

    equal(errors.length, 1);

    ok(errors[0] instanceof TestError);
  });

  it('assert :: update dependency failure', async () => {
    const createHandler = mock.fn(commonStepHandler.create);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        update: () => {
          throw new TestError();
        }
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        create: createHandler
      }
    };

    const newState = {
      ...baseState,
      entryB: {
        type: TestEntryType.B,
        entryId: 'entryB',
        entryName: 'resource-b',
        dependencies: ['entryA'],
        parameters: {}
      }
    };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(createHandler.mock.callCount(), 0);

    notEqual(result.entryA?.result, { type: 'updated' });
    notEqual(result.entryB?.result, { type: 'created' });

    equal(errors.length, 2);

    ok(errors[0] instanceof TestError);
    ok(errors[1] instanceof SkipFailedEntryDependencyError);
    ok(errors[1].message.includes('resource-b'));
  });

  it('assert :: rollout failure', async () => {
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        rollout: () => {
          throw new TestError();
        },
        cleanup: cleanupHandler
      }
    };

    const newState = { ...baseState };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(cleanupHandler.mock.callCount(), 0);

    deepEqual(result.entryA?.result, { type: 'updated' });
    ok(result.entryA?.partial);

    equal(errors.length, 1);

    ok(errors[0] instanceof TestError);
  });

  it('assert :: rollout dependency failure', async () => {
    const rolloutHandler = mock.fn(commonStepHandler.rollout);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        rollout: rolloutHandler
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        rollout: () => {
          throw new TestError();
        }
      }
    };

    const oldState: EntryStates<TestEntryState> = {
      entryA: {
        type: TestEntryType.A,
        entryId: 'entryA',
        entryName: 'entryA',
        dependencies: ['entryB'],
        parameters: {}
      },
      entryB: {
        type: TestEntryType.B,
        entryId: 'entryB',
        entryName: 'entryB',
        dependencies: [],
        parameters: {}
      }
    };

    const steps = await planSteps(oldState, oldState, { handlers });

    const { result, errors } = await applySteps(steps, oldState, oldState, { handlers });

    equal(rolloutHandler.mock.callCount(), 0);

    deepEqual(result.entryA?.result, { type: 'updated' });
    ok(result.entryA?.partial);

    equal(errors.length, 2);

    ok(errors[0] instanceof TestError);
    ok(errors[1] instanceof SkipFailedEntryDependencyError);
  });

  it('assert :: cleanup failure', async () => {
    const unrelatedDeleteHandler = mock.fn(commonStepHandler.delete);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        cleanup: () => {
          throw new TestError();
        }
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

    const newState = { ...baseState };

    const steps = await planSteps(newState, oldState, { handlers });

    const { result, errors } = await applySteps(steps, newState, oldState, { handlers });

    equal(unrelatedDeleteHandler.mock.callCount(), 1);

    equal(result.entryB, undefined);
    deepEqual(result.entryA?.result, { type: 'rolled-out' });
    ok(result.entryA?.partial);

    equal(errors.length, 1);

    ok(errors[0] instanceof TestError);
  });

  it('assert :: delete dependent failure', async () => {
    const deleteAHandler = mock.fn(commonStepHandler.delete);
    const deleteBHandler = mock.fn(commonStepHandler.delete);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        delete: deleteAHandler
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        delete: deleteBHandler
      },
      [TestEntryType.C]: {
        ...commonStepHandler,
        delete: () => {
          throw new TestError();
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
      },
      entryC: {
        type: TestEntryType.C,
        entryId: 'entryC',
        entryName: 'entryC',
        dependencies: ['entryB'],
        parameters: {}
      }
    };

    const steps = await planSteps(undefined, oldState, { handlers });

    const { result, errors } = await applySteps(steps, undefined, oldState, { handlers });

    equal(deleteAHandler.mock.callCount(), 0);
    equal(deleteBHandler.mock.callCount(), 0);

    deepEqual(result, oldState);

    equal(errors.length, 3);

    ok(errors[0] instanceof TestError);
    ok(errors[1] instanceof SkipEntryDeletionError);
    ok(errors[2] instanceof SkipEntryDeletionError);
  });

  it('assert :: delete failure', async () => {
    const deleteHandler = mock.fn(() => {
      throw new TestError();
    });

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        delete: deleteHandler
      }
    };

    const steps = await planSteps(undefined, baseState, { handlers });

    const { result, errors } = await applySteps(steps, undefined, baseState, { handlers });

    equal(deleteHandler.mock.callCount(), 1);
    ok(result.entryA);

    equal(errors.length, 1);

    ok(errors[0] instanceof TestError);
  });
});
