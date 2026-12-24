/**
 * Incoming request.
 */
export type QueueRequest = {
  /**
   *  Unique identifier for the request.
   */
  readonly requestId: string;

  /**
   * Time the message was sent to the queue.
   */
  readonly sentAt: Date;

  /**
   * Current attempt increased on every queue retry.
   */
  readonly attempt: number;

  /**
   * Maximum attempts to process the message.
   */
  readonly maxAttempts: number;

  /**
   * Unique identifier across multiple services.
   */
  readonly traceId?: string;
};
