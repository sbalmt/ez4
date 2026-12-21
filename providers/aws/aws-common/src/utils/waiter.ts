import { Wait } from '@ez4/utils';

export type ActionAttempter<T> = () => Promise<T>;

export type WaitOptions = Wait.Options & {
  /**
   * Extra error names to retry.
   */
  errors?: string[];
};

const DefaultRetryErrors = ['ConflictException', 'ResourceConflictException', 'InvalidParameterValueException'];

/**
 * Try to create a resource using the given function, and if the creation fails,
 * it will keep trying until the maximum attempts.
 *
 * @param callback Resource creation function.
 * @param options Retry options.
 * @returns Returns the creation function result.
 */
export const waitCreation = async <T>(callback: ActionAttempter<T>, options?: WaitOptions) => {
  return waitAction(callback, options);
};

/**
 * Try to update a resource using the given function, and if the update fails,
 * it will keep trying until the maximum attempts.
 *
 * @param callback Resource update function.
 * @param options Retry options.
 * @returns Returns the update function result.
 */
export const waitUpdates = async <T>(callback: ActionAttempter<T>, options?: WaitOptions) => {
  return waitAction(callback, options);
};

/**
 * Try to delete a resource using the given function, and if the deletion fails,
 * it will keep trying until the maximum attempts.
 *
 * @param callback Resource deletion function.
 * @param options Retry options.
 *
 * @returns Returns the deletion function result.
 */
export const waitDeletion = async <T>(callback: ActionAttempter<T>, options?: WaitOptions) => {
  return waitAction(callback, options);
};

/**
 * Try to perform the given action function, and if it fails, it will keep trying
 * until the maximum attempts as long as the error name is retryable.
 *
 * @param callback Action function.
 * @param options Retry options.
 *
 * @returns Returns the action function result.
 */
export const waitAction = <T>(callback: ActionAttempter<T>, options?: WaitOptions) => {
  const retryErrors = [...DefaultRetryErrors, ...(options?.errors ?? [])];

  return Wait.until(async (currentAttempt, maxAttempts) => {
    const isLastAttempt = currentAttempt === maxAttempts;

    try {
      return await callback();
    } catch (error) {
      if (isLastAttempt || !(error instanceof Error) || !retryErrors.includes(error.name)) {
        throw error;
      }

      return Wait.RetryAttempt;
    }
  }, options);
};
