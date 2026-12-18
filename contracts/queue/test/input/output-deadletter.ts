import type { Environment } from '@ez4/common';
import type { Queue } from '@ez4/queue';

interface TestMessage extends Queue.Message {}

/**
 * @description Queue to test dead-letter configuration.
 */
export declare class TestQueue extends Queue.Unordered<TestMessage> {
  subscriptions: [];

  deadLetter: Queue.UseDeadLetter<{
    retention: 60;
    maxAttempts: 5;
  }>;
}

export declare class TestDeadLetterQueue extends Queue.Unordered<TestMessage> {
  subscriptions: [];
}

export declare class TestCustomQueue extends Queue.Unordered<TestMessage> {
  subscriptions: [];

  deadLetter: Queue.UseDeadLetter<{
    service: Environment.Service<TestDeadLetterQueue>;
    maxAttempts: 5;
  }>;
}
