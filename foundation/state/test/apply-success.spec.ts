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

describe('apply tests', () => {
  it('assert :: create action', async () => {
    const createHandler = mock.fn(commonStepHandler.create);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        create: createHandler
      }
    };

    const steps = await planSteps(baseState, undefined, { handlers });

    const { result, errors } = await applySteps(steps, baseState, undefined, { handlers });

    equal(createHandler.mock.callCount(), 1);

    deepEqual(result.entryA?.result, { type: 'created' });

    equal(errors.length, 0);
  });

  it('assert :: replace action', async () => {
    ok(baseState.entryA);

    const replaceHandler = mock.fn(commonStepHandler.replace);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.B]: {
        ...commonStepHandler,
        replace: replaceHandler
      }
    };

    const newState = {
      entryA: {
        ...baseState.entryA,
        type: TestEntryType.B
      }
    };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(replaceHandler.mock.callCount(), 1);

    deepEqual(result.entryA?.result, { type: 'replaced' });

    equal(errors.length, 0);
  });

  it('assert :: update action', async () => {
    const updateHandler = mock.fn(commonStepHandler.update);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        update: updateHandler,
        rollout: () => undefined
      }
    };

    const newState = { ...baseState };
    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(updateHandler.mock.callCount(), 1);

    deepEqual(result.entryA?.result, { type: 'updated' });

    equal(errors.length, 0);
  });

  it('assert :: update (no preview)', async () => {
    const previewHandler = mock.fn(() => undefined);
    const rolloutHandler = mock.fn(commonStepHandler.rollout);
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        preview: previewHandler,
        rollout: rolloutHandler,
        cleanup: cleanupHandler
      }
    };

    const newState = { ...baseState };
    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(previewHandler.mock.callCount(), 1);
    equal(rolloutHandler.mock.callCount(), 0);
    equal(cleanupHandler.mock.callCount(), 0);

    equal(result.entryA?.result, undefined);

    equal(errors.length, 0);
  });

  it('assert :: update (no result)', async () => {
    const rolloutHandler = mock.fn(commonStepHandler.rollout);
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        update: () => undefined,
        rollout: rolloutHandler,
        cleanup: cleanupHandler
      }
    };

    const newState = { ...baseState };
    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(rolloutHandler.mock.callCount(), 0);
    equal(cleanupHandler.mock.callCount(), 0);

    equal(result.entryA?.result, undefined);

    equal(errors.length, 0);
  });

  it('assert :: rollout action', async () => {
    const rolloutHandler = mock.fn(commonStepHandler.rollout);
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);
    const deleteHandler = mock.fn(commonStepHandler.delete);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        rollout: rolloutHandler,
        cleanup: cleanupHandler
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        delete: deleteHandler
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

    equal(rolloutHandler.mock.callCount(), 1);
    equal(cleanupHandler.mock.callCount(), 1);
    equal(deleteHandler.mock.callCount(), 1);

    deepEqual(result.entryA?.result, { type: 'cleaned' });
    equal(result.entryB, undefined);

    equal(errors.length, 0);
  });

  it('assert :: cleanup action', async () => {
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        cleanup: cleanupHandler
      }
    };

    const newState = { ...baseState };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(cleanupHandler.mock.callCount(), 1);

    deepEqual(result.entryA?.result, { type: 'cleaned' });

    equal(errors.length, 0);
  });

  it('assert :: cleanup (skipped, no rollout)', async () => {
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        rollout: () => undefined,
        cleanup: cleanupHandler
      }
    };

    const newState = { ...baseState };

    const steps = await planSteps(newState, baseState, { handlers });

    const { result, errors } = await applySteps(steps, newState, baseState, { handlers });

    equal(cleanupHandler.mock.callCount(), 0);

    deepEqual(result.entryA?.result, { type: 'updated' });

    equal(errors.length, 0);
  });

  it('assert :: delete action', async () => {
    const deleteHandler = mock.fn(commonStepHandler.delete);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        delete: deleteHandler
      }
    };

    const steps = await planSteps(undefined, baseState, { handlers });

    const { result, errors } = await applySteps(steps, undefined, baseState, { handlers });

    equal(deleteHandler.mock.callCount(), 1);

    equal(result.entryA, undefined);

    equal(errors.length, 0);
  });

  it('assert :: delete (after rollout, no cleanup)', async () => {
    const rolloutHandler = mock.fn(() => undefined);
    const cleanupHandler = mock.fn(commonStepHandler.cleanup);
    const deleteHandler = mock.fn(commonStepHandler.delete);

    const handlers: StepHandlers<TestEntryState> = {
      [TestEntryType.A]: {
        ...commonStepHandler,
        rollout: rolloutHandler,
        cleanup: cleanupHandler
      },
      [TestEntryType.B]: {
        ...commonStepHandler,
        delete: deleteHandler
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

    equal(rolloutHandler.mock.callCount(), 1);
    equal(cleanupHandler.mock.callCount(), 0);
    equal(deleteHandler.mock.callCount(), 1);

    equal(result.entryB, undefined);

    equal(errors.length, 0);
  });
});
