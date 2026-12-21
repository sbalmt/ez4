import type { ProviderContext } from '@ez4/emulator';
import type { Client, Vault } from '@ez4/vault';

import { isAnyString } from '@ez4/utils';

import { ProviderEvent } from '../types/events';

export const createLocalClient = <T extends Vault.Service>(context: Pick<ProviderContext, 'request'>): Client<T> => {
  return {
    async read(name) {
      const value = await context.request(ProviderEvent.Read, {
        name: String(name)
      });

      if (!isAnyString(value)) {
        throw new Error(`Vault secret '${String(name)}' has no value.`);
      }

      return value;
    }
  };
};
