import type { Service as CommonService } from '@ez4/common';
import type { VaultSecret, VaultSecrets } from './secrets';
import type { Client } from './client';

/**
 * Provide all contracts for a self-managed vault service.
 */
export namespace Vault {
  export type Secret = VaultSecret;
  export type Secrets = VaultSecrets;

  /**
   * Secret string definition.
   */
  export type UseSecret<T extends Secret> = T;

  /**
   * Custom vault tags.
   */
  export type UseTags<T extends CommonService.Tags> = T;

  /**
   * Vault service.
   */
  export declare abstract class Service implements CommonService.Provider {
    /**
     * Named vault secrets.
     */
    abstract readonly secrets: Secrets;

    /**
     * Custom tags associated to the vault.
     */
    readonly tags?: CommonService.Tags;

    /**
     * Service client.
     */
    readonly client: Client<this>;

    /**
     * No linked services available.
     */
    readonly services: never;

    /**
     * No service variables available.
     */
    readonly variables: never;

    /**
     * No service options available.
     */
    readonly options: never;
  }
}
