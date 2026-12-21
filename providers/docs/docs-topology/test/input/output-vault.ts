import type { Vault, SecretType } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'test-token';
    }>;
  };
}
