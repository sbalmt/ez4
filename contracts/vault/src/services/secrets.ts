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
   * Raw string type.
   */
  readonly type: SecretType;

  /**
   * Initial value.
   */
  readonly value: string;
};
