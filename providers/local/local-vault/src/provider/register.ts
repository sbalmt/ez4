import type { EmulateServiceEvent } from '@ez4/project/library';

import { isVaultService, registerTriggers as registerVaultTriggers } from '@ez4/vault/library';
import { tryCreateTrigger } from '@ez4/project/library';

import { registerLocalService } from './local';

export const registerTriggers = () => {
  registerVaultTriggers();

  tryCreateTrigger('@ez4/local-vault', {
    'emulator:getServices': ({ service, options }: EmulateServiceEvent) => {
      return isVaultService(service) ? registerLocalService(service, options) : null;
    }
  });
};
