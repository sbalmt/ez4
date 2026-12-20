import type { Vault, SecretType } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  secrets: {
    extra: {
      type: SecretType.Raw;
      unexpected: true;
      value: 'sample';
    };
  };
}
