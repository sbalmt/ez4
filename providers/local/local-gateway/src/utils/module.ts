import type { EmulateServiceContext, EmulatorLinkedServices, LinkedVariables, ServeOptions } from '@ez4/project/library';
import type { FunctionSignature, ServiceListener, ServiceMiddleware } from '@ez4/common/library';
import type { WorkerErrorHandler } from '@ez4/emulator';
import type { InvokerIncoming } from '../types/invoker';
import type { AnyObject } from '@ez4/utils';

import { GatewayDefaults } from '@ez4/gateway/library';
import { getContextReferences } from '@ez4/project/library';
import { createModule } from '@ez4/emulator';

export type GatewayModuleOptions = {
  handler: FunctionSignature;
  middlewares?: ServiceMiddleware[];
  listener?: ServiceListener;
  services?: EmulatorLinkedServices;
  variables?: LinkedVariables | undefined;
  errors?: WorkerErrorHandler;
  timeout?: number;
  memory?: number;
  invoker: {
    name: string;
    options?: AnyObject;
  };
};

export const invokeGatewayModule = <T>(
  options: ServeOptions,
  context: EmulateServiceContext,
  module: GatewayModuleOptions,
  request: InvokerIncoming
) => {
  const { handler, middlewares = [], listener, services = {}, variables, invoker, errors, timeout, memory } = module;

  const references = getContextReferences(handler, ...middlewares, listener);

  const instance = createModule<T>({
    services: context.makeDescriptors(services),
    references: context.makeReferences(services, references),
    workspacePath: options.workspacePath,
    handler,
    middlewares,
    listener,
    errors,
    invoker: {
      ...invoker,
      module: '@ez4/local-gateway/worker'
    },
    environment: {
      memory: memory ?? GatewayDefaults.Memory,
      timeout: timeout ?? GatewayDefaults.Timeout,
      variables: {
        ...options.variables,
        ...variables
      }
    }
  });

  return instance.invoke(request);
};
