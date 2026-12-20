import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { Service, Environment } from '@ez4/common';
import type { Queue } from '@ez4/queue';

interface TestMessage extends Queue.Message {
  foo: string;
}

/**
 * @description Queue to test subscriptions.
 */
export declare class TestQueue extends Queue.Unordered<TestMessage> {
  subscriptions: [
    // Inline subscription.
    Queue.UseSubscription<{
      handler: typeof testHandler;
      architecture: ArchitectureType.Arm;
      logLevel: LogLevel.Error;
      logRetention: 7;
      concurrency: 2;
      batch: 5;
    }>,

    // Subscription reference.
    TestSubscription,

    // Indexed subscription reference.
    QueueSubscriptions['item']
  ];

  // Services to all subscriptions.
  services: {
    selfClient: Environment.Service<TestQueue>;
  };
}

interface QueueSubscriptions {
  item: Queue.UseSubscription<{
    handler: typeof testHandler;
  }>;
}

declare class TestSubscription implements Queue.Subscription<TestMessage> {
  handler: typeof testHandler;

  runtime: RuntimeType.Node24;

  memory: 128;

  files: ['path/to/file-a.txt', 'path/to/file-b.json'];

  debug: true;

  // Variable only for this subscription.
  variables: {
    TEST_VAR: 'test-literal-value';
  };
}

function testHandler(request: Queue.Incoming<TestMessage>, context: Service.Context<TestQueue>) {
  const { selfClient } = context;

  // Ensure request types.
  const requestId: string = request.requestId;
  const message: TestMessage = request.message;

  console.log(requestId, message);

  // Ensure context types.
  selfClient.receiveMessage({
    messages: 1,
    polling: 5
  });

  selfClient.sendMessage({
    foo: 'test'
  });
}
