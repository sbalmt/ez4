import type { Ws } from '@ez4/gateway';

export interface TestMessage {
  handler: typeof messageHandler;
}

export declare class TestService extends Ws.Service<{}> {
  connect: Ws.UseConnect<{
    handler: typeof connectHandler;
  }>;

  disconnect: Ws.UseDisconnect<{
    handler: typeof disconnectHandler;
  }>;

  message: TestMessage;
}

function connectHandler() {}

function disconnectHandler() {}

function messageHandler() {}
