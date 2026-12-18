import type { Queue } from '@ez4/queue';

type TestMessage = {};

// Concrete class is not allowed.
class TestDeadLetter {
  maxAttempts!: 10;
}

export declare class TestQueue extends Queue.Unordered<TestMessage> {
  deadLetter: TestDeadLetter;

  subscriptions: [];
}
