import type { EntryStates } from '@ez4/state';
import type { TestEntryState } from './common/entry';

import { planSteps, StepAction } from '@ez4/state';
import { describe, it } from 'node:test';
import { equal } from 'node:assert/strict';

import { commonStepHandlers } from './common/handler';
import { TestEntryType } from './common/entry';
import { ok } from 'node:assert';

const baseState: EntryStates<TestEntryState> = {
  // entryA needs to wait for entryC.
  entryA: {
    type: TestEntryType.A,
    entryId: 'entryA',
    entryName: 'entryA',
    dependencies: ['entryC'],
    parameters: {}
  },
  // entryB needs to wait for entryD.
  entryB: {
    type: TestEntryType.B,
    entryId: 'entryB',
    entryName: 'entryB',
    dependencies: ['entryD'],
    parameters: {}
  },
  // entryC needs to wait for entryB and entryD.
  entryC: {
    type: TestEntryType.C,
    entryId: 'entryC',
    entryName: 'entryC',
    dependencies: ['entryB', 'entryD'],
    parameters: {}
  },
  // entryD is the first to perform.
  entryD: {
    type: TestEntryType.D,
    entryId: 'entryD',
    entryName: 'entryD',
    dependencies: [],
    parameters: {}
  }
};

describe('plan tests', () => {
  it('assert :: create actions order', async () => {
    const steps = await planSteps(baseState, undefined, { handlers: commonStepHandlers });

    equal(steps.length, 4);

    equal(steps[0].action, StepAction.Create);
    equal(steps[0].entryId, 'entryD');
    equal(steps[0].order, 0);

    equal(steps[1].action, StepAction.Create);
    equal(steps[1].entryId, 'entryB');
    equal(steps[1].order, 1);

    equal(steps[2].action, StepAction.Create);
    equal(steps[2].entryId, 'entryC');
    equal(steps[2].order, 2);

    equal(steps[3].action, StepAction.Create);
    equal(steps[3].entryId, 'entryA');
    equal(steps[3].order, 3);
  });

  it('assert :: replace actions order', async () => {
    ok(baseState.entryC);

    const newState: EntryStates<TestEntryState> = {
      ...baseState,
      // entryC has changed its type.
      entryC: {
        ...baseState.entryC,
        type: TestEntryType.E
      }
    };

    const steps = await planSteps(newState, baseState, { handlers: commonStepHandlers });

    equal(steps.length, 10);

    equal(steps[0].action, StepAction.Update);
    equal(steps[0].entryId, 'entryD');
    equal(steps[0].order, 0);

    equal(steps[1].action, StepAction.Update);
    equal(steps[1].entryId, 'entryB');
    equal(steps[1].order, 1);

    equal(steps[2].action, StepAction.Replace);
    equal(steps[2].entryId, 'entryC');
    equal(steps[2].order, 2);

    equal(steps[3].action, StepAction.Update);
    equal(steps[3].entryId, 'entryA');
    equal(steps[3].order, 3);

    equal(steps[4].action, StepAction.Rollout);
    equal(steps[4].entryId, 'entryD');
    equal(steps[4].order, 4);

    equal(steps[5].action, StepAction.Rollout);
    equal(steps[5].entryId, 'entryB');
    equal(steps[5].order, 5);

    equal(steps[6].action, StepAction.Rollout);
    equal(steps[6].entryId, 'entryA');
    equal(steps[6].order, 6);

    equal(steps[7].action, StepAction.Cleanup);
    equal(steps[7].entryId, 'entryD');
    equal(steps[7].order, 7);

    equal(steps[8].action, StepAction.Cleanup);
    equal(steps[8].entryId, 'entryB');
    equal(steps[8].order, 8);

    equal(steps[9].action, StepAction.Cleanup);
    equal(steps[9].entryId, 'entryA');
    equal(steps[9].order, 9);
  });

  it('assert :: update actions order', async () => {
    ok(baseState.entryA);

    const newState: EntryStates<TestEntryState> = {
      entryA: { ...baseState.entryA, dependencies: [] },
      entryB: baseState.entryB,
      entryD: baseState.entryD,
      // entryC: not specified, so it'll be deleted.
      entryE: {
        type: TestEntryType.E,
        entryId: 'entryE',
        entryName: 'entryE',
        dependencies: [],
        parameters: {}
      }
    };

    const steps = await planSteps(newState, baseState, { handlers: commonStepHandlers });

    equal(steps.length, 11);

    equal(steps[0].action, StepAction.Update);
    equal(steps[0].entryId, 'entryA');
    equal(steps[0].order, 0);

    equal(steps[1].action, StepAction.Update);
    equal(steps[1].entryId, 'entryD');
    equal(steps[1].order, 0);

    equal(steps[2].action, StepAction.Create);
    equal(steps[2].entryId, 'entryE');
    equal(steps[2].order, 0);

    equal(steps[3].action, StepAction.Update);
    equal(steps[3].entryId, 'entryB');
    equal(steps[3].order, 1);

    equal(steps[4].action, StepAction.Rollout);
    equal(steps[4].entryId, 'entryA');
    equal(steps[4].order, 2);

    equal(steps[5].action, StepAction.Rollout);
    equal(steps[5].entryId, 'entryD');
    equal(steps[5].order, 2);

    equal(steps[6].action, StepAction.Rollout);
    equal(steps[6].entryId, 'entryB');
    equal(steps[6].order, 3);

    equal(steps[7].action, StepAction.Cleanup);
    equal(steps[7].entryId, 'entryA');
    equal(steps[7].order, 4);

    equal(steps[8].action, StepAction.Cleanup);
    equal(steps[8].entryId, 'entryD');
    equal(steps[8].order, 4);

    equal(steps[9].action, StepAction.Cleanup);
    equal(steps[9].entryId, 'entryB');
    equal(steps[9].order, 5);

    equal(steps[10].action, StepAction.Delete);
    equal(steps[10].entryId, 'entryC');
    equal(steps[10].order, 6);
  });

  it('assert :: delete actions order', async () => {
    const steps = await planSteps(undefined, baseState, { handlers: commonStepHandlers });

    equal(steps.length, 4);

    equal(steps[0].action, StepAction.Delete);
    equal(steps[0].entryId, 'entryA');
    equal(steps[0].order, 0);

    equal(steps[1].action, StepAction.Delete);
    equal(steps[1].entryId, 'entryC');
    equal(steps[1].order, 1);

    equal(steps[2].action, StepAction.Delete);
    equal(steps[2].entryId, 'entryB');
    equal(steps[2].order, 2);

    equal(steps[3].action, StepAction.Delete);
    equal(steps[3].entryId, 'entryD');
    equal(steps[3].order, 3);
  });
});
