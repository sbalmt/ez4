import type { Vault, SecretType } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  // @ts-expect-error The secret value is missing.
  secrets: {
    missingValue: {
      type: SecretType.Raw;
    };
  };
}
