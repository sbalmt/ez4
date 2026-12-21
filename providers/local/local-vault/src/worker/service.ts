import type { ProviderContext } from '@ez4/emulator';
import type { Client, Vault } from '@ez4/vault';

import { createLocalClient } from '@ez4/local-vault/client';

export const makeLocalService = <T extends Vault.Service>(_options: unknown, context: ProviderContext) => {
  return (): Client<T> => createLocalClient<T>(context);
};
