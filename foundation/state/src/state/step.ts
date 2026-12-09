/**
 * A step action.
 */
export const enum StepAction {
  Create = 'create',
  Replace = 'replace',
  Update = 'update',
  Rollout = 'rollout',
  Cleanup = 'cleanup',
  Delete = 'delete'
}
