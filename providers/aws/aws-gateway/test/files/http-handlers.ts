import type { Http } from '@ez4/gateway';

type Request = {
  headers: {
    authorization: string;
  };
  parameters: {
    id: string;
  };
  query: {
    count: number;
  };
  identity: {
    user: string;
  };
  body: {
    message: string;
  };
};

export const request = (request: Http.Incoming<Request>): Http.Response => {
  return {
    status: 200,
    headers: {
      'x-handler': 'http'
    },
    body: {
      method: request.method,
      path: request.path,
      encoded: request.encoded,
      requestId: request.requestId,
      traceId: request.traceId,
      authorization: request.headers.authorization,
      parameter: request.parameters.id,
      query: request.query.count,
      identity: request.identity.user,
      message: request.body.message,
      ignored: true
    }
  };
};
