import type { Vault, SecretType } from '@ez4/vault';

type TestSecrets = {
  key: NamedSecureString;
  label: NamedRawString;
};

interface SecretTypes {
  raw: SecretType.Raw;
}

declare class NamedSecureString implements Vault.Secret {
  type: SecretType.Secure;
  value: 'test-value';
  ttl: 30;
}

interface NamedRawString extends Vault.Secret {
  type: SecretTypes['raw'];
  value: 'test-label';
}

export declare class TestVault extends Vault.Service {
  secrets: TestSecrets;
}
