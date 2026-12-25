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
 * @summary Tool Error
 * @description Throw an MCP tool error and record internal context.
 */
export function errorHandler(request: ErrorRequest): ErrorResponse {
  const { reason } = request.arguments;

  throw new McpToolError(reason, {
    code: 'EXAMPLE_TOOL_ERROR',
    reason
  });
}
