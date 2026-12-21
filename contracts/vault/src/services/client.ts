import type { Vault } from './contract';

/**
 * Options for reading a secret.
 */
export type ReadOptions = {
  /**
   * Maximum age, in seconds, of a cached value.
   * Set to zero or less, or NaN, to bypass the cache without changing it.
   * Omit to use the secret's default.
   */
  readonly ttl?: number;
};

/**
 * Read-only client for declared vault secrets.
 */
export interface Client<T extends Vault.Service> {
  /**
   * Read a declared secret, optionally using a cached value within the requested TTL.
   * Rejects if it cannot be read.
   *
   * @param name Name of the declared secret.
   * @param options Optional cache settings.
   * @returns Returns the secret value.
   */
  read<K extends keyof T['secrets']>(name: K, options?: ReadOptions): Promise<string>;
}
