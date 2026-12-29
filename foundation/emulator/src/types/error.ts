import type { AnyObject } from '@ez4/utils';

/**
 * Reconstruct a serialized worker error.
 */
export type WorkerErrorHandler = (error: WorkerError) => Error | undefined;

/**
 * Serialized error returned by a worker.
 */
export type WorkerError = {
  name: string;
  message: string;
  data?: AnyObject;
  stack?: string;
};
