import type { Vault, SecretType } from '@ez4/vault';

class ConcreteSecret {
  type!: SecretType.Secure;
  value!: 'test-secret';
}

export declare class TestVault extends Vault.Service {
  secrets: {
    token: ConcreteSecret;
  };
}
