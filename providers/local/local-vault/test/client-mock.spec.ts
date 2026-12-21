import type { TestVault } from './files/vault';

import { equal, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { VaultTester } from '@ez4/local-vault/tester';

describe('local vault mock tests', () => {
  it('assert :: read secret (mock value and missing value)', async () => {
    const vault = VaultTester.getClientMock<TestVault>('TestVault', {
      secrets: { token: 'mock-token' }
    });

    equal(await vault.read('token', { ttl: 30 }), 'mock-token');
    await rejects(vault.read('label'), /has no mock value/);
    equal(vault.read.mock.callCount(), 2);

    // @ts-expect-error Mock clients only accept declared secret names.
    await rejects(vault.read('missing'), /has no mock value/);
  });

  it('assert :: mock client (install and restore)', async () => {
    VaultTester.setClientMock<TestVault>('TestVault', {
      secrets: { token: 'mock-token' }
    });

    try {
      const vault = await VaultTester.getClient<TestVault>('TestVault');

      equal(await vault.read('token'), 'mock-token');
    } finally {
      VaultTester.restoreClient('TestVault');
    }

    const vault = await VaultTester.getClient<TestVault>('TestVault');

    equal(await vault.read('token'), 'local-test-token');
  });
});
