import { SchedulerDefaults } from '@ez4/scheduler/library';
import { FunctionDefaults } from '@ez4/aws-function';

export namespace Defaults {
  /**
   * Default retry attempts for failed target invocations.
   */
  export const MaxRetries = SchedulerDefaults.MaxRetries;

  /**
   * Default maximum event age (in seconds) for retry attempts.
   */
  export const MaxAge = SchedulerDefaults.MaxAge;

  /**
   * Default function log level.
   */
  export const LogLevel = FunctionDefaults.LogLevel;

  /**
   * Default log retention in days.
   */
  export const LogRetention = FunctionDefaults.LogRetention;

  /**
   * Default function architecture.
   */
  export const Architecture = FunctionDefaults.Architecture;

  /**
   * Default function runtime.
   */
  export const Runtime = FunctionDefaults.Runtime;

  /**
   * Default function timeout.
   */
  export const Timeout = SchedulerDefaults.Timeout;

  /**
   * Default function memory.
   */
  export const Memory = SchedulerDefaults.Memory;
}
