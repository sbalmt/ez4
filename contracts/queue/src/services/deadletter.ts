import type { QueueMessage } from './message';
import type { Queue } from './contract';

/**
 * Queue dead-letter configuration.
 */
export type QueueDeadLetter<T extends QueueMessage = QueueMessage> = QueueManagedDeadLetter | QueueCustomDeadLetter<T>;

/**
 * Automatically created dead-letter queue configuration.
 */
export interface QueueManagedDeadLetter {
  /**
   * Maximum attempts for the message before it goes to the dead-letter queue.
   */
  readonly maxAttempts: number;

  /**
   * Maximum retention time (in minutes) for the automatically created dead-letter queue.
   */
  readonly retention?: number;
}

/**
 * Custom dead-letter queue configuration.
 */
export interface QueueCustomDeadLetter<T extends QueueMessage = QueueMessage> {
  /**
   * Maximum attempts for the message before it goes to the dead-letter queue.
   */
  readonly maxAttempts: number;

  /**
   * Custom queue to receive messages after the maximum attempts are reached.
   */
  readonly service: {
    readonly reference: Queue.Service<T, any>;
  };
}
