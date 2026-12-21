import type { Environment } from '@ez4/common';
import type { Vault, SecretType } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  secrets: {
    empty: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.Variable<'EZ4_VAULT_TEST_EMPTY'>;
    }>;
  };
}
