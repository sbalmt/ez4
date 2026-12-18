import type { Environment } from '@ez4/common';
import type { Queue } from '@ez4/queue';

interface TestMessage extends Queue.Message {}

export declare class TestQueue extends Queue.Unordered<TestMessage> {
  subscriptions: [];

  deadLetter: Queue.UseDeadLetter<{
    service: Environment.Service<TestQueue>;
    maxAttempts: 3;
  }>;
}
