import type { LinkedServices } from '@ez4/project/library';
import type { ReflectionTypes } from '@ez4/reflection';
import type { AuthHandler } from '../auth/types';
import type { HttpHandler } from '../http/types';
import type { McpHandler } from '../mcp/types';

import { deepEqual } from '@ez4/utils';

import { ServiceCollisionError } from '../../errors/service';
import { attachValidatorLinkedServices } from './validator';

export const attachProviderLinkedServices = (
  handler: HttpHandler | AuthHandler | McpHandler,
  services: LinkedServices,
  reflection: ReflectionTypes,
  errorList: Error[],
  fileName?: string,
  workspacePath?: string
) => {
  const { provider, request } = handler;

  if (!provider?.services) {
    return;
  }

  if (request) {
    attachValidatorLinkedServices(handler, provider.services, reflection, workspacePath);
  }

  for (const serviceName in provider.services) {
    const handlerServiceType = provider.services[serviceName];
    const currentServiceType = services[serviceName];

    if (!currentServiceType) {
      services[serviceName] = handlerServiceType;
      continue;
    }

    if (!deepEqual(currentServiceType, handlerServiceType)) {
      errorList.push(new ServiceCollisionError(serviceName, fileName));
    }
  }
};
