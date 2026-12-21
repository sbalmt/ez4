import type { Ws } from '@ez4/gateway';

export interface TestConnection {
  handler: typeof connectHandler;
}

export declare class TestService extends Ws.Service<{}> {
  connect: TestConnection;

  disconnect: Ws.UseDisconnect<{
    handler: typeof disconnectHandler;
  }>;

  message: Ws.UseMessage<{
    handler: typeof messageHandler;
  }>;
}

function connectHandler() {}

function disconnectHandler() {}

function messageHandler() {}
