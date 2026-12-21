import type { Vault, SecretType } from '@ez4/vault';

class ConcreteSecrets {
  token!: {
    type: SecretType.Secure;
    value: 'test-secret';
  };
}

export declare class TestVault extends Vault.Service {
  // @ts-expect-error A concrete class is not a valid secrets declaration.
  secrets: ConcreteSecrets;
}
