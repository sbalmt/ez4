import type { ContextSource, DeployOptions, EventContext } from '@ez4/project/library';
import type { VaultService } from '@ez4/vault/library';
import type { Client } from '../client';

import { getParameterState } from '../parameter/utils';
import { getParameterName } from './utils';

export const prepareLinkedClient = (context: EventContext, service: VaultService, options: DeployOptions): ContextSource => {
  const { parameters, dependencyIds } = getClientParameters(context, service, options);

  const clientParameters = JSON.stringify(parameters);

  return {
    module: 'Client',
    from: '@ez4/aws-parameters/client',
    constructor: `@{EZ4_MODULE_IMPORT}.make(${clientParameters})`,
    dependencyIds
  };
};

const getClientParameters = (context: EventContext, service: VaultService, options: DeployOptions) => {
  const parameters: Record<string, Client.Parameter> = {};
  const dependencyIds: string[] = [];

  for (const secret in service.secrets) {
    const name = getParameterName(service, secret, options);
    const state = getParameterState(context, name, options);

    dependencyIds.push(state.entryId);

    parameters[secret] = {
      ttl: service.secrets[secret].ttl,
      name: state.parameters.name
    };
  }

  return {
    parameters,
    dependencyIds
  };
};
