import type { AuthIdentity } from '../auth/identity';
import type { WebJsonBody } from '../body';

/**
 * MCP tool request delivered to a tool handler.
 */
export interface McpRequest {
  /**
   * Authenticated identity returned by the route authorizer.
   *
   * - Populated only when an authorizer is configured.
   * - Excluded from the MCP tool input schema.
   * - Can be used for access control, multi-tenant routing, and auditing.
   */
  readonly identity?: AuthIdentity;

  /**
   * Tool arguments sent by the MCP client.
   *
   * - Extracted from JSON-RPC `params.arguments`.
   * - Must be a JSON object.
   * - Automatically validated against the reflected concrete request type.
   *
   * @example
   * ```ts
   * declare class AddRequest implements Http.McpRequest {
   *   arguments: {
   *     a: number;
   *     b: number;
   *   };
   * }
   * ```
   */
  readonly arguments?: WebJsonBody & object;
}
