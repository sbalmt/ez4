import type { Ws } from '@ez4/gateway';

type ConnectionRequest = {
  headers: {
    authorization: string;
  };
  query: {
    version: string;
  };
  identity: {
    user: string;
  };
};

export const connect = (request: Ws.Incoming<ConnectionRequest>): void => {
  const { connectionId, headers, query, identity } = request;

  if (connectionId !== 'connection-1' || headers.authorization !== 'token' || query.version !== '1' || identity.user !== 'user-1') {
    throw new Error('Unexpected connect request.');
  }
};

export const disconnect = (request: Ws.Incoming<ConnectionRequest>): void => {
  const { connectionId, identity } = request;

  if (connectionId !== 'connection-1' || identity.user !== 'user-1') {
    throw new Error('Unexpected disconnect request.');
  }
};

type MessageRequest = {
  identity: {
    user: string;
  };
  body: {
    message: string;
  };
};

export const message = (request: Ws.Incoming<MessageRequest>): Ws.Response => {
  return {
    body: {
      connectionId: request.connectionId,
      requestId: request.requestId,
      identity: request.identity.user,
      message: request.body.message,
      ignored: true
    }
  };
};
