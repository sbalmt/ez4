import type { Ws } from '@ez4/gateway';

export declare class TestService extends Ws.Service<{}> {
  // @ts-expect-error Connect must be a connection type.
  connect: string;

  disconnect: Ws.UseDisconnect<{
    handler: typeof disconnectHandler;
  }>;

  message: Ws.UseMessage<{
    handler: typeof messageHandler;
  }>;
}

function disconnectHandler() {}

function messageHandler() {}
