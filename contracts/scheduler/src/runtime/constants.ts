export namespace SchedulerDefaults {
  /**
   * Default retry attempts for failed target invocations.
   */
  export const MaxRetries = 0;

  /**
   * Default maximum event age (in seconds) for retry attempts.
   */
  export const MaxAge = 3600;

  /**
   * Default handler timeout (in seconds).
   */
  export const Timeout = 90;

  /**
   * Default handler memory (in megabytes).
   */
  export const Memory = 192;
}
