import type { Environment } from '@ez4/common';
import type { Queue } from '@ez4/queue';
import type { messageHandlerA, messageHandlerB, messageHandlerC } from './handlers';
import type { queueMiddleware } from './middleware';
import type { queueListener } from './listener';
import type { MessageRequest } from './types';

/**
 * Custom dead-letter queue used by Sqs.
 */
export declare class SqsDeadLetter extends Queue.Unordered<MessageRequest> {
  /**
   * Retain failed messages for 24 hours.
   */
  retention: 1440;

  /**
   * No handlers are attached to the dead-letter queue.
   */
  subscriptions: [];
}

/**
 * Example of AWS SQS deployed with EZ4.
 */
export declare class Sqs extends Queue.Unordered<MessageRequest> {
  /**
   * Maximum amount of time for the handler to acknowledge the message.
   */
  timeout: 30;

  /**
   * Retention period (in minutes) for all messages in the queue.
   */
  retention: 600;

  /**
   * Enable long polling with max 20 seconds of wait time.
   */
  polling: 20;

  /**
   * Predefined delay for any message to be delivered.
   */
  delay: 10;

  /**
   * Optionally enable dead-letter queue.
   */
  deadLetter: Queue.UseDeadLetter<{
    /**
     * Use an existing queue as the dead-letter queue.
     */
    service: Environment.Service<SqsDeadLetter>;

    /**
     * After 5 attempts, the message is sent to the dead-letter.
     */
    maxAttempts: 5;
  }>;

  /**
   * Define the message group Id field from MessageRequest for Fair mode.
   */
  fairMode: Queue.UseFairMode<{
    groupId: 'foo';
  }>;

  /**
   * Define a linear backoff in case of failures.
   */
  backoff: Queue.UseBackoff<{
    minDelay: 15;
    maxDelay: 15;
  }>;

  /**
   * Custom tags for the queue.
   */
  tags: Queue.UseTags<{
    TestTag: 'test-tag';
  }>;

  /**
   * All handlers for this queue (When more than one subscription is set, they are chosen randomly).
   */
  subscriptions: [
    Queue.UseSubscription<{
      /**
       * Message handler.
       */
      handler: typeof messageHandlerA;
      middlewares: [typeof queueMiddleware];

      /**
       * Invocation life-cycle function.
       */
      listener: typeof queueListener;

      /**
       * Allow up to 2 lambdas concurrently.
       */
      concurrency: 2;
    }>,
    Queue.UseSubscription<{
      handler: typeof messageHandlerB;
      middlewares: [typeof queueMiddleware];
      listener: typeof queueListener;

      /**
       * Allow up to 5 messages per handler invocation.
       */
      batch: 5;
    }>
  ];

  /**
   * Environment variables for all handlers.
   */
  variables: {
    TEST_VAR1: 'hello-world';
  };

  /**
   * Expose its client to all handlers.
   */
  services: {
    selfVariables: Environment.ServiceVariables;
    selfClient: Environment.Service<Sqs>;
  };
}

/**
 * Example of AWS FIFO SQS deployed with EZ4.
 */
export declare class FifoSqs extends Queue.Ordered<MessageRequest> {
  /**
   * Maximum amount of time for the handler to acknowledge the message.
   */
  timeout: 150;

  /**
   * Define the message group Id field from MessageRequest for FIFO mode.
   */
  fifoMode: Queue.UseFifoMode<{
    groupId: 'foo';
  }>;

  /**
   * Optionally enable dead-letter queue.
   */
  deadLetter: Queue.UseDeadLetter<{
    /**
     * After 10 attempts, the message is sent to the dead-letter.
     */
    maxAttempts: 10;
  }>;

  /**
   * Define a progressive randomized backoff in case of failures.
   */
  backoff: Queue.UseBackoff<{
    minDelay: 5;
    maxDelay: 90;
  }>;

  /**
   * Custom tags for the queue.
   */
  tags: Queue.UseTags<{
    TestTag: 'test-tag';
  }>;

  /**
   * All handlers for this queue.
   */
  subscriptions: [
    Queue.UseSubscription<{
      handler: typeof messageHandlerC;
      middlewares: [typeof queueMiddleware];
      listener: typeof queueListener;
    }>
  ];

  /**
   * Environment variables for all handlers.
   */
  variables: {
    TEST_VAR1: 'hello-world';
  };

  /**
   * Expose its client to all handlers.
   */
  services: {
    selfVariables: Environment.ServiceVariables;
    selfClient: Environment.Service<FifoSqs>;
  };
}
