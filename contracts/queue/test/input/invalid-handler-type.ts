import type { Queue } from '@ez4/queue';

interface TestMessage extends Queue.Message {}

export declare class TestQueue extends Queue.Unordered<TestMessage> {
  // @ts-expect-error Subscription handlers must be functions.
  subscriptions: [
    {
      handler: string;
    }
  ];
}
