import type { McpToolResult } from '../../types/mcp/result';

import { McpToolError } from '@ez4/gateway';

/**
 * Resolve an MCP tool execution error into a graceful tool result.
 *
 * @param error Tool execution error.
 * @returns Returns the resolved MCP tool error result.
 */
export const resolveMcpToolError = (error: unknown): McpToolResult => {
  const message = error instanceof McpToolError ? error.message : 'Tool execution failed.';

  return {
    isError: true,
    content: [
      {
        type: 'text',
        text: message
      }
    ]
  };
};
