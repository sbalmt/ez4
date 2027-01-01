import type { Http } from '@ez4/gateway';

import { McpToolError } from '@ez4/gateway';

export class CustomError extends Error {}

type AddRequest = {
  arguments: {
    a: number;
    b: number;
  };
};

/**
 * Handler to test mcp tool requests and responses.
 */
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

/**
 * Handler to test mcp tool requests and responses.
 */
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
      traceId: request.traceId,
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

/**
 * Handler to test mcp tool execution errors.
 */
export const error = (request: Http.Incoming<ErrorRequest>): Http.McpResponse => {
  const { reason } = request.arguments;

  throw new McpToolError(reason, {
    reason
  });
};

/**
 * Handler to test MCP tool execution mapped errors.
 */
export const mcpCustomError = () => {
  throw new CustomError('Mapped MCP failure.');
};
