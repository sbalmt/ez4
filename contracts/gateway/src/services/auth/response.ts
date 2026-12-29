import type { AuthIdentity } from './identity';

/**
 * Authorization response.
 */
export interface AuthResponse {
  /**
   * Permissions granted to the authenticated caller.
   *
   * - Evaluated against route and operation permission requirements.
   * - Kept separate from `identity` and not passed to application handlers.
   * - Can be derived from OAuth scopes, roles, IAM policies, or another policy system.
   * - All declared permissions must be present for access to be granted.
   */
  readonly permissions?: string[];

  /**
   * Authorization identity.
   *
   * - Returned when the authorizer successfully handle the incoming request.
   * - When omitted, the request is treated as unauthorized.
   * - Attached to the handler's `request.identity` field.
   *
   * @example
   * ```ts
   * identity: {
   *   userId: String.UUID;
   *   tenantId: Integer.Any;
   *   roles: RolesEnum[];
   * }
   * ```
   */
  readonly identity?: AuthIdentity;
}
