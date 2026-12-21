import type { Client, Vault } from '@ez4/vault';

import { Runner } from '@ez4/project/library';

export namespace VaultRunner {
  export const getClient = <T extends Vault.Service>(resourceName: string) => {
    return Runner.getServiceClient(resourceName) as Promise<Client<T>>;
  };
}
