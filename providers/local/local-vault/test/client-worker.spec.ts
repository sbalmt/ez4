import type { ProviderVaultEvent } from '../src/types/events';

import { deepEqual, equal, rejects } from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';

import { createModule, registerProvider, unregisterProvider } from '@ez4/emulator';

import { ProviderEvent } from '../src/types/events';

const TEST_PROVIDER = 'local-test-vault-provider';

const createTestModule = <T>(handlerName: string) => {
  return createModule<T>({
    environment: {
      memory: 64,
      timeout: 3
    },
    handler: {
      file: 'test/files/handlers.ts',
      name: handlerName,
      position: [1, 1]
    },
    invoker: {
      provider: TEST_PROVIDER,
      file: 'test/files/handlers.ts',
      name: 'makeInvoker'
    },
    services: {
      Vault: {
        provider: TEST_PROVIDER,
        module: '@ez4/local-vault/worker',
        name: 'makeLocalService'
      }
    },
    references: {
      vault: 'Vault'
    }
  });
};

describe('worker vault tests', () => {
  let lastProviderEvent: ProviderVaultEvent | undefined;

  before(() => {
    registerProvider<ProviderVaultEvent>(TEST_PROVIDER, {
      eventTypes: [ProviderEvent.Read],
      eventHandler: (_event, payload) => {
        if (!payload) {
          throw new Error('Missing vault read payload.');
        }

        lastProviderEvent = payload;

        if (payload.name === 'token') {
          return 'worker-test-token';
        }

        throw new Error(`Vault secret '${payload.name}' was not declared.`);
      }
    });
  });

  beforeEach(() => {
    lastProviderEvent = undefined;
  });

  after(() => {
    unregisterProvider(TEST_PROVIDER);
  });

  it('assert :: read secret (declared)', async () => {
    const module = createTestModule<string>('readSecret');

    const result = await module.invoke({});

    equal(result, 'worker-test-token');

    deepEqual(lastProviderEvent, { name: 'token' });
  });

  it('assert :: read secret (undeclared)', async () => {
    const module = createTestModule('readMissingSecret');

    await rejects(() => module.invoke({}), /was not declared/);

    deepEqual(lastProviderEvent, { name: 'missing' });
  });
});
