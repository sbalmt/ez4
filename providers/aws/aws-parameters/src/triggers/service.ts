import type { PrepareResourceEvent, ServiceEvent } from '@ez4/project/library';

import { isVaultService } from '@ez4/vault/library';

import { createParameter } from '../parameter/service';
import { getParameterName } from './utils';
import { prepareLinkedClient } from './client';

export const prepareLinkedServices = ({ service, options, context }: ServiceEvent) => {
  if (isVaultService(service)) {
    return prepareLinkedClient(context, service, options);
  }

  return null;
};

export const prepareServices = ({ state, service, options, context }: PrepareResourceEvent) => {
  if (!isVaultService(service)) {
    return false;
  }

  for (const name in service.secrets) {
    const secret = service.secrets[name];

    const parameterState = createParameter(state, {
      name: getParameterName(service, name, options),
      getParameterValue: () => secret.value,
      type: secret.type,
      ttl: secret.ttl,
      tags: {
        ...service.tags,
        ...options.tags
      }
    });

    context.setServiceState(parameterState.entryId, options, parameterState);
  }

  return true;
};
