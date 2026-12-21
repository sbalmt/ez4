import type { Client, Vault } from '@ez4/vault';
import type { Mock } from 'node:test';
import type { ClientMockOptions } from '../client/mock';

import { Tester } from '@ez4/project/library';

import { mock } from 'node:test';

import { createClientMock } from '../client/mock';

export namespace VaultTester {
  export type MockOptions<T extends Vault.Service> = ClientMockOptions<T>;

  export type ClientMock<T extends Vault.Service> = Client<T> & {
    read: Mock<Client<T>['read']>;
  };

  export const getClient = <T extends Vault.Service>(resourceName: string) => {
    return Tester.getServiceClient(resourceName) as Promise<Client<T>>;
  };

  export const getClientMock = <T extends Vault.Service>(resourceName: string, options?: MockOptions<T>): ClientMock<T> => {
    const client = createClientMock<T>(resourceName, options) as ClientMock<T>;

    mock.method(client, 'read');

    return client;
  };

  export const setClientMock = <T extends Vault.Service>(resourceName: string, options?: MockOptions<T>) => {
    Tester.mockServiceClient(resourceName, getClientMock<T>(resourceName, options));
  };

  export const restoreClient = (resourceName: string) => {
    Tester.restoreServiceClient(resourceName);
  };
}
