import type { Http } from '@ez4/gateway';

import { McpToolError } from '@ez4/gateway';

declare class ErrorRequest implements Http.McpRequest {
  arguments: {
    /**
     * @description Reason for the tool error.
     */
    reason: string;
  };
}

declare class ErrorResponse implements Http.McpResponse {}

/**
 * @title Tool Error
 * @description Raise an MCP tool error while preserving internal error context.
 */
export function errorHandler(request: Http.Incoming<ErrorRequest>): ErrorResponse {
  const { reason } = request.arguments;

  throw new McpToolError(reason, {
    code: 'EXAMPLE_TOOL_ERROR',
    reason
  });
}
