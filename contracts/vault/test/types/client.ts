import type { Vault, SecretType } from '@ez4/vault';

import { assertType } from '@ez4/utils';

export declare class TestVault extends Vault.Service {
  secrets: {
    token: Vault.UseSecret<{
      type: SecretType.Secure;
      value: 'test-secret';
      ttl: 60;
    }>;

    label: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'test-label';
    }>;
  };
}

declare const client: TestVault['client'];

const token = client.read('token');
const cached = client.read('token', { ttl: 60 });
const label = client.read('label');

assertType<Promise<string>, typeof token>(true);
assertType<Promise<string>, typeof cached>(true);
assertType<Promise<string>, typeof label>(true);
