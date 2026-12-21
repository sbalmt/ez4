import type { Vault, SecretType } from '@ez4/vault';
import type { Environment } from '@ez4/common';

/**
 * Vault backed by AWS Systems Manager Parameter Store.
 */
export declare class ApiVault extends Vault.Service {
  /**
   * Declare the secrets available through the vault client.
   */
  secrets: {
    /**
     * API key stored as an SSM parameter.
     */
    apiKey: Vault.UseSecret<{
      /**
       * Store the value as an encrypted SecureString.
       */
      type: SecretType.Secure;

      /**
       * Resolved from the deployment environment.
       */
      value: Environment.Variable<'SUPER_SECRET_API_KEY'>;

      /**
       * Cache reads for up to 60 seconds by default.
       */
      ttl: 60;
    }>;
  };
}
