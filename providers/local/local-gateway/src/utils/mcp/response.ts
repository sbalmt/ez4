import type { EmulatorResponse } from '@ez4/project/library';
import type { JsonRpcId } from '@ez4/gateway/utils';
import type { McpError } from '@ez4/gateway';

import { getMappedMcpError, getRpcErrorResponse, getRpcSuccessResponse } from '@ez4/gateway/utils';
import { McpProtocol } from '@ez4/gateway';

export const getEmptyResponse = (traceId?: string): EmulatorResponse => {
  return {
    status: 202,
    headers: {
      'mcp-protocol-version': McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    }
  };
};

export const getSuccessResponse = (id: JsonRpcId | undefined, result: unknown, traceId?: string): EmulatorResponse => {
  const payload = getRpcSuccessResponse(id, result);

  return {
    status: 200,
    body: JSON.stringify(payload),
    headers: {
      'content-type': 'application/json',
      'mcp-protocol-version': McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    }
  };
};

export const getMcpErrorResponse = (id: JsonRpcId | undefined, error: McpError, traceId?: string): EmulatorResponse => {
  const payload = getRpcErrorResponse(id, {
    code: error.code,
    message: error.message,
    data: error.context
  });

  return {
    status: 200,
    body: JSON.stringify(payload),
    headers: {
      'content-type': 'application/json',
      'mcp-protocol-version': McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    }
  };
};

export const getErrorResponse = (id: JsonRpcId | undefined, error?: Error, traceId?: string): EmulatorResponse => {
  const payload = getRpcSuccessResponse(id, {
    isError: true,
    content: [
      {
        type: 'text',
        text: error?.message ?? 'Tool execution failed.'
      }
    ]
  });

  return {
    status: 200,
    body: JSON.stringify(payload),
    headers: {
      'content-type': 'application/json',
      'mcp-protocol-version': McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    }
  };
};

export const getMappedErrorResponse = (
  id: JsonRpcId | undefined,
  error: Error,
  mcpErrors?: string[],
  traceId?: string
): EmulatorResponse => {
  if (mcpErrors) {
    const mcpError = getMappedMcpError(error, mcpErrors);

    if (mcpError) {
      return getErrorResponse(id, mcpError, traceId);
    }
  }

  return getErrorResponse(id, undefined, traceId);
};
