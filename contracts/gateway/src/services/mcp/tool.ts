import type { McpRequest } from './request';
import type { McpResponse } from './response';
import type { McpHandler } from './handler';

/**
 * MCP tool definition.
 *
 * Tools are discovered through `tools/list` and invoked through `tools/call`.
 */
export interface McpTool<T extends McpRequest = any, U extends McpResponse = McpResponse> {
  /**
   * Stable client-facing tool identifier.
   *
   * - Defaults to the handler function name.
   * - Should be explicit for public tools to avoid changes during refactors.
   */
  readonly name?: string;

  /**
   * Permissions required to discover and invoke this tool.
   *
   * - Combined with route-level permissions.
   * - All listed permissions must be granted by the authorizer.
   * - A tool without them is omitted from `tools/list`.
   */
  readonly permissions?: string[];

  /**
   * Function invoked by the MCP `tools/call` request.
   *
   * - Receives validated arguments from the tool request.
   * - Its request type generates the tool input schema.
   * - Its response type can generate an output schema from structured content.
   */
  readonly handler: McpHandler<T, U>;
}
