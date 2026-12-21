import type { ServeOptions, ServiceEmulator } from '@ez4/project/library';
import type { VaultService } from '@ez4/vault/library';
import type { ProviderVaultEvent } from '../types/events';

import { registerProvider, unregisterProvider } from '@ez4/emulator';
import { getServiceName } from '@ez4/project/library';
import { isAnyString } from '@ez4/utils';

import { ProviderEvent } from '../types/events';

export const registerLocalService = (service: VaultService, options: ServeOptions): ServiceEmulator => {
  const identifier = getServiceName(service.name, options);
  const provider = `vault:${identifier}`;

  return {
    type: 'Vault',
    name: service.name,
    options: service.options,
    identifier,
    bootstrapHandler: () => {
      registerProvider<ProviderVaultEvent>(provider, {
        eventTypes: [ProviderEvent.Read],
        eventHandler: (_event, payload) => {
          if (!payload || !isAnyString(payload.name)) {
            throw new Error('Missing vault secret name.');
          }

          if (!service.secrets[payload.name]) {
            throw new Error(`Vault secret '${payload.name}' was not declared.`);
          }

          return service.secrets[payload.name].value;
        }
      });
    },
    shutdownHandler: () => {
      unregisterProvider(provider);
    },
    exportDescriptor: () => ({
      name: 'makeLocalService',
      module: '@ez4/local-vault/worker',
      provider
    })
  };
};
