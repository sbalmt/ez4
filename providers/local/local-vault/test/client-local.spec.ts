import type { OtherVault, TestVault } from './files/vault';

import { equal, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { VaultTester } from '@ez4/local-vault/tester';

describe('local vault client tests', () => {
  it('assert :: read secret (with and without TTL)', async () => {
    const vault = await VaultTester.getClient<TestVault>('TestVault');

    const token = await vault.read('token');
    const uncachedToken = await vault.read('token', { ttl: 0 });
    const cachedLabel = await vault.read('label', { ttl: 10 });
    const label = await vault.read('label');

    equal(token, 'local-test-token');
    equal(uncachedToken, 'local-test-token');
    equal(cachedLabel, 'local-test-label');
    equal(label, 'local-test-label');
  });

  it('assert :: read secret (undeclared)', async () => {
    const vault = await VaultTester.getClient<TestVault>('TestVault');

    // @ts-expect-error Unknown names must also fail at runtime.
    await rejects(vault.read('missing'), /was not declared/);
  });

  it('assert :: read secret (different vaults)', async () => {
    const first = await VaultTester.getClient<TestVault>('TestVault');
    const second = await VaultTester.getClient<OtherVault>('OtherVault');

    equal(await first.read('token'), 'local-test-token');
    equal(await second.read('token'), 'other-test-token');
  });
});
