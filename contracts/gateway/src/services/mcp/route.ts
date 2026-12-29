import type { HttpListener } from '../http/listener';
import type { HttpMiddleware } from '../http/middleware';
import type { AuthHandler } from '../auth/handler';
import type { AuthRequest } from '../auth/request';
import type { WebTarget } from '../target';
import type { McpTool } from './tool';

/**
 * MCP route exposed over HTTP.
 *
 * - Provides one JSON-RPC MCP endpoint containing all configured tools.
 * - Reuses HTTP authorization, middleware, lifecycle, CORS, and deployment settings.
 * - Uses POST for the HTTP JSON-RPC transport.
 */
export interface McpRoute<T extends McpTool<any, any> = McpTool<any, any>, U extends AuthRequest = any> extends WebTarget {
  /**
   * Stable MCP server and generated handler name.
   */
  readonly name: string;

  /**
   * MCP endpoint path.
   *
   * - Must use the POST method.
   * - This is the endpoint configured in MCP clients.
   *
   * @example
   * ```ts
   * path: 'POST /mcp'
   * ```
   */
  readonly path: `POST /${string}`;

  /**
   * Optional entry-point authorizer for the MCP route.
   *
   * - Runs before MCP JSON-RPC requests are handled.
   * - Can authenticate clients and enrich the request identity.
   * - Reuses the standard HTTP authorizer contract.
   */
  readonly authorizer?: AuthHandler<U>;

  /**
   * Middleware functions wrapping the generated MCP protocol handler.
   */
  readonly middlewares?: HttpMiddleware<any>[];

  /**
   * Life-cycle listener for the generated MCP route handler.
   */
  readonly listener?: HttpListener<any>;

  /**
   * Permissions required for every MCP operation on this route.
   */
  readonly permissions?: string[];

  /**
   * Exception classes whose messages may be returned as MCP tool errors.
   *
   * - `McpToolError` does not need to be listed.
   * - Mapped exceptions expose their original message as tool result text.
   * - Exceptions are allowlisted by class identity.
   * - Unmapped exceptions are sanitized.
   *
   * @example
   * ```ts
   * mcpErrors: [
   *   ResourceNotFoundError,
   *   ResourceConflictError
   * ];
   * ```
   */
  readonly mcpErrors?: Error[];

  /**
   * Disables deployment of the MCP route.
   */
  readonly disabled?: boolean;

  /**
   * Enables CORS for MCP HTTP requests and client preflight requests.
   */
  readonly cors?: boolean;

  /**
   * Enables VPC access for the generated MCP handler.
   *
   * - Use when MCP tools need access to private resources.
   * - May increase cold-start latency.
   */
  readonly vpc?: boolean;

  /**
   * MCP tools exposed through this endpoint.
   *
   * - Tool names default to handler function names.
   * - Handler request and structured response types generate MCP schemas.
   */
  readonly tools: T[];
}
