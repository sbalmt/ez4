import { registerTriggers as registerAwsTriggers } from '@ez4/aws-common';
import { registerTriggers as registerIdentityTriggers } from '@ez4/aws-identity';
import { registerTriggers as registerVaultTriggers } from '@ez4/vault/library';
import { tryCreateTrigger } from '@ez4/project/library';

import { registerParameterProvider } from '../parameter/provider';
import { prepareExecutionPolicy } from './policy';
import { prepareLinkedServices, prepareServices } from './service';

export const registerTriggers = () => {
  registerAwsTriggers();
  registerIdentityTriggers();
  registerVaultTriggers();

  tryCreateTrigger('@ez4/aws-parameters', {
    'deploy:prepareExecutionPolicy': prepareExecutionPolicy,
    'deploy:prepareLinkedService': prepareLinkedServices,
    'deploy:prepareResources': prepareServices
  });

  registerParameterProvider();
};
