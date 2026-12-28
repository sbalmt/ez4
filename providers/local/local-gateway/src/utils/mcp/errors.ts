import type { WorkerError } from '@ez4/emulator';

import {
  McpError,
  McpInternalError,
  McpInvalidParamsError,
  McpInvalidRequestError,
  McpMethodNotFoundError,
  McpParseError,
  McpToolError
} from '@ez4/gateway';

import { reconstructGatewayError } from '../errors';

export const reconstructMcpError = (error: WorkerError) => {
  const data = {
    ...error.data,
    stack: error.stack
  };

  switch (error.name) {
    case McpError.name: {
      return Object.assign(new McpError(-1, error.message), data);
    }

    case McpParseError.name: {
      return Object.assign(new McpParseError(error.message), data);
    }

    case McpInvalidRequestError.name: {
      return Object.assign(new McpInvalidRequestError(error.message), data);
    }

    case McpMethodNotFoundError.name: {
      return Object.assign(new McpMethodNotFoundError(error.message), data);
    }

    case McpInvalidParamsError.name: {
      return Object.assign(new McpInvalidParamsError(error.message), data);
    }

    case McpInternalError.name: {
      return Object.assign(new McpInternalError(error.message), data);
    }

    case McpToolError.name: {
      return Object.assign(new McpToolError(error.message), data);
    }

    default: {
      return reconstructGatewayError(error);
    }
  }
};
