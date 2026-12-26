import type { EmulatorResponse } from '@ez4/project/library';
import type { JsonRpcId } from '@ez4/gateway/utils';
import type { McpError } from '@ez4/gateway';

import { getRpcErrorResponse, getRpcSuccessResponse } from '@ez4/gateway/utils';
import { McpProtocol } from '@ez4/gateway';

export const getMcpEmptyResponse = (): EmulatorResponse => {
  return {
    status: 202,
    headers: {
      'mcp-protocol-version': McpProtocol.Version
    }
  };
};

export const getMcpSuccessResponse = (id: JsonRpcId | undefined, result: unknown): EmulatorResponse => {
  const payload = getRpcSuccessResponse(id, result);

  return {
    status: 200,
    body: JSON.stringify(payload),
    headers: {
      'content-type': 'application/json',
      'mcp-protocol-version': McpProtocol.Version
    }
  };
};

export const getMcpErrorResponse = (id: JsonRpcId | undefined, error: McpError): EmulatorResponse => {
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
      'mcp-protocol-version': McpProtocol.Version
    }
  };
};
