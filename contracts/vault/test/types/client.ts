import type { Vault, SecretType } from '@ez4/vault';

import { assertType } from '@ez4/utils';

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'test-secret';
    }>;

    label: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'test-label';
    }>;
  };
}

declare const client: TestVault['client'];

const token = client.read('token');
const label = client.read('label');

assertType<Promise<string>, typeof token>(true);
assertType<Promise<string>, typeof label>(true);

// @ts-expect-error The client only accepts secrets declared on the vault.
client.read('unknown');
