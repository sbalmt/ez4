import type { Vault, SecretType } from '@ez4/vault';

declare class UnmarkedSecret {
  type: SecretType.Secure;
  value: 'test-secret';
}

export declare class TestVault extends Vault.Service {
  secrets: {
    token: UnmarkedSecret;
  };
}
