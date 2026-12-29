import type { Http } from '@ez4/gateway';

import { McpToolError } from '@ez4/gateway';
import { CustomError } from '../errors';

declare class ErrorRequest implements Http.McpRequest {
  arguments: {
    /**
     * @description Reason for the tool error.
     */
    reason: string;

    /**
     * @description Whether to raise the allowlisted custom error.
     * @default false
     */
    custom?: boolean;
  };
}

declare class ErrorResponse implements Http.McpResponse {}

/**
 * @title Tool Error
 * @description Raise an MCP tool error while preserving internal error context.
 */
export function errorHandler(request: Http.Incoming<ErrorRequest>): ErrorResponse {
  const { reason, custom = false } = request.arguments;

  if (custom) {
    throw new CustomError(reason);
  }

  throw new McpToolError(reason, {
    code: 'EXAMPLE_TOOL_ERROR',
    reason
  });
}
