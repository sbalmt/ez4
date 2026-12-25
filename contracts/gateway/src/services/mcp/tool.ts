import type { McpRequest } from './request';
import type { McpResponse } from './response';
import type { McpHandler } from './handler';

/**
 * MCP tool definition.
 *
 * Tools are discovered through `tools/list` and invoked through `tools/call`.
 */
export interface McpTool<T extends McpRequest = McpRequest, U extends McpResponse = McpResponse> {
  /**
   * Stable client-facing tool identifier.
   *
   * - Defaults to the handler function name.
   * - Should be explicit for public tools to avoid changes during refactors.
   */
  readonly name?: string;

  /**
   * Function invoked by the MCP `tools/call` request.
   *
   * - Receives validated arguments from the tool request.
   * - Its request type generates the tool input schema.
   * - Its response type can generate an output schema from structured content.
   */
  readonly handler: McpHandler<T, U>;
}
