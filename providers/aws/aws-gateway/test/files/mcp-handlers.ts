import type { Http } from '@ez4/gateway';

import { McpToolError } from '@ez4/gateway';

type AddRequest = {
  arguments: {
    a: number;
    b: number;
  };
};

export const add = (request: Http.Incoming<AddRequest>): Http.McpResponse => {
  const { a, b } = request.arguments;

  return {
    content: [
      {
        text: `${a + b}`
      }
    ],
    output: {
      result: a + b
    }
  };
};

type EchoRequest = {
  arguments: {
    message: string;
  };
};

export const echo = (request: Http.Incoming<EchoRequest>): Http.McpResponse => {
  const { message } = request.arguments;

  return {
    content: [
      {
        text: message
      }
    ],
    output: {
      requestId: request.requestId,
      method: request.method,
      path: request.path,
      encoded: request.encoded,
      message
    }
  };
};

type ErrorRequest = {
  arguments: {
    reason: string;
  };
};

export const error = (request: Http.Incoming<ErrorRequest>): Http.McpResponse => {
  const { reason } = request.arguments;

  throw new McpToolError(reason, {
    reason
  });
};
