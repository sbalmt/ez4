import type { Vault } from './contract';

/**
 * Read-only client for declared vault secrets.
 */
export interface Client<T extends Vault.Service> {
  /**
   * Read a declared secret, potentially from a provider's cache.
   * Rejects if it cannot be read.
   */
  read<K extends keyof T['secrets']>(name: K): Promise<string>;
}
