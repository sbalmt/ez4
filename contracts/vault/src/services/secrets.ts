import type { SecretType } from '../types/secrets';

/**
 * Named secret values.
 */
export type VaultSecrets = Record<string, VaultSecret>;

/**
 * Secret value.
 */
export type VaultSecret = {
  /**
   * String value type.
   */
  readonly type: SecretType;

  /**
   * Default cache TTL (in seconds) for the value.
   */
  readonly ttl?: number;

  /**
   * Initial value.
   */
  readonly value: string;
};
