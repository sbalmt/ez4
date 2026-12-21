import type { Vault, SecretType } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  secrets: {
    dynamic: Vault.UseSecret<{
      type: SecretType.Raw;
      value: string;
    }>;
  };
}
