import type { StepHandler, StepHandlers } from '@ez4/state';
import type { TestEntryState } from './entry';

import { TestEntryType } from './entry';

export const commonStepHandler: StepHandler<TestEntryState> = {
  equals: (_candidate, _current) => true,
  preview: (_candidate, _current) => ({ counts: 1 }),
  create: (_candidate) => ({ type: 'created' }),
  replace: (_candidate, _current) => ({ type: 'replaced' }),
  update: (_candidate, _current) => ({ type: 'updated' }),
  rollout: (_candidate, _current) => ({ type: 'rolled-out' }),
  cleanup: (_candidate, _current) => ({ type: 'cleaned' }),
  delete: (_candidate) => {}
};

export const commonStepHandlers: StepHandlers<TestEntryState> = {
  [TestEntryType.A]: commonStepHandler,
  [TestEntryType.B]: commonStepHandler,
  [TestEntryType.C]: commonStepHandler,
  [TestEntryType.D]: commonStepHandler,
  [TestEntryType.E]: commonStepHandler
};
