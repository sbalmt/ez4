import type { Client, Vault } from '@ez4/vault';

export type ClientMockOptions<T extends Vault.Service> = {
  secrets?: Partial<Record<keyof T['secrets'], string>>;
};

export const createClientMock = <T extends Vault.Service>(resourceName: string, options?: ClientMockOptions<T>): Client<T> => {
  return {
    read(name) {
      const value = options?.secrets?.[name];

      if (value === undefined) {
        return Promise.reject(new Error(`Vault secret '${String(name)}' has no mock value in '${resourceName}'.`));
      }

      return Promise.resolve(value);
    }
  };
};
