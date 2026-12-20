import type { Vault } from '@ez4/vault';

export declare class TestVault extends Vault.Service {
  // @ts-expect-error The secret type is unsupported.
  secrets: {
    invalid: {
      type: 'unknown';
      value: 'sample';
    };
  };
}
