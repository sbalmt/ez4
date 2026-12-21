import type { Environment, Service } from '@ez4/common';
import type { Vault, SecretType } from '@ez4/vault';
import type { Factory } from '@ez4/factory';

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'test-secret';
    }>;
  };
}

interface ConsumerClient {
  read(): Promise<string>;
}

export declare class TestConsumer extends Factory.Service<ConsumerClient> {
  handler: typeof createConsumer;

  services: {
    vault: Environment.Service<TestVault>;
  };
}

function createConsumer({ vault }: Service.Context<TestConsumer>): ConsumerClient {
  return {
    read: () => vault.read('token')
  };
}
