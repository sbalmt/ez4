import type { SecretType, Vault } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'local-test-token';
      ttl: 60;
    }>;
    label: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'local-test-label';
    }>;
  };
}

export declare class OtherVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'other-test-token';
    }>;
  };
}
