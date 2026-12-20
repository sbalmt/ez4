import type { Vault, SecretType } from '@ez4/vault';
import type { Environment } from '@ez4/common';

type DefaultTTL = 60;

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.Variable<'EZ4_VAULT_TEST_TOKEN'>;
      ttl: DefaultTTL;
    }>;

    label: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'test-label';
      ttl: 0;
    }>;

    rawEnv: Vault.UseSecret<{
      type: SecretType.Raw;
      value: Environment.Variable<'EZ4_VAULT_TEST_TOKEN'>;
    }>;

    literal: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'test-literal';
      ttl: -1;
    }>;

    fallback: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.VariableOrValue<'EZ4_VAULT_TEST_MISSING', 'test-default'>;
      ttl: 0.5;
    }>;
  };

  tags: Vault.UseTags<{
    FOO: 'foo';
    BAR: 'bar';
  }>;
}
