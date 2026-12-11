import type { EntryStates } from '@ez4/state';
import type { TestEntryState } from './common/entry';

import { HandlerNotFoundError, EntriesNotFoundError, applySteps, planSteps } from '@ez4/state';

import { describe, it } from 'node:test';
import { rejects } from 'node:assert/strict';

import { commonStepHandlers } from './common/handler';
import { TestEntryType } from './common/entry';

describe('apply errors tests', () => {
  it('throws :: entries not found', async () => {
    await rejects(() => applySteps([], undefined, undefined, { handlers: commonStepHandlers }), EntriesNotFoundError);
  });

  it('throws :: handler not found', async () => {
    const state: EntryStates<TestEntryState> = {
      entryA: {
        type: TestEntryType.A,
        entryId: 'entryA',
        entryName: 'entryA',
        dependencies: [],
        parameters: {}
      }
    };

    const steps = await planSteps(state, undefined, {
      handlers: commonStepHandlers
    });

    // Can't find handler for TestEntryType.A.
    await rejects(() => applySteps(steps, state, undefined, { handlers: {} }), HandlerNotFoundError);
  });
});
