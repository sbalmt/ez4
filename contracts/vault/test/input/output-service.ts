import type { Vault, SecretType } from '@ez4/vault';
import type { Environment } from '@ez4/common';

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.Variable<'EZ4_VAULT_TEST_TOKEN'>;
    }>;

    label: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'test-label';
    }>;

    rawEnv: Vault.UseSecret<{
      type: SecretType.Raw;
      value: Environment.Variable<'EZ4_VAULT_TEST_TOKEN'>;
    }>;

    literal: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'test-literal';
    }>;

    fallback: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.VariableOrValue<'EZ4_VAULT_TEST_MISSING', 'test-default'>;
    }>;
  };

  tags: Vault.UseTags<{
    FOO: 'foo';
    BAR: 'bar';
  }>;
}
