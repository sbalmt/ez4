import type { StepContext } from '@ez4/state';

export const mockStepContext = (): StepContext => ({
  force: false,
  getDependents: () => [],
  getDependencies: () => [],
  getConnections: () => [],
  addWarning: () => undefined,
  canDelete: () => true
});
