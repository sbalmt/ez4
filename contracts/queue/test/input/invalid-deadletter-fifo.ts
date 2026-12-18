import type { Environment } from '@ez4/common';
import type { Queue } from '@ez4/queue';

interface TestMessage extends Queue.Message {
  group: string;
}

export declare class TestDeadLetterQueue extends Queue.Ordered<TestMessage> {
  subscriptions: [];

  fifoMode: Queue.UseFifoMode<{
    groupId: 'group';
  }>;
}

export declare class TestQueue extends Queue.Unordered<TestMessage> {
  subscriptions: [];

  deadLetter: Queue.UseDeadLetter<{
    service: Environment.Service<TestDeadLetterQueue>;
    maxAttempts: 3;
  }>;
}
