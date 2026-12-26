import type { EmulateServiceContext, EmulatorResponse, ServeOptions } from '@ez4/project/library';
import type { HttpService } from '@ez4/gateway/library';
import type { Http } from '@ez4/gateway';
import type { MatchingHttpRoute } from '../../utils/route';

import { reconstructGatewayError } from '../../utils/errors';
import { invokeGatewayModule } from '../../utils/module';

export const processHttpRequest = async (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingHttpRoute,
  identity?: Http.Identity
) => {
  const { handler, preferences } = route;
  const { provider } = handler;

  const targetMiddlewares = [...(service.defaults?.middlewares ?? []), ...(route.middlewares ?? [])];

  return invokeGatewayModule<EmulatorResponse>(
    options,
    context,
    {
      handler,
      middlewares: targetMiddlewares,
      listener: route.listener ?? service.defaults?.listener,
      services: provider?.services,
      timeout: route.timeout ?? service.defaults?.timeout,
      memory: route.memory ?? service.defaults?.memory,
      errors: reconstructGatewayError,
      variables: {
        ...service.variables,
        ...route.variables,
        ...provider?.variables
      },
      invoker: {
        name: 'makeHttpRequestInvoker',
        options: {
          request: handler.request,
          response: handler.response,
          preferences,
          httpErrors: {
            ...service.defaults?.httpErrors,
            ...route.httpErrors
          }
        }
      }
    },
    {
      method: route.method,
      path: route.path,
      headers: route.headers,
      parameters: route.parameters,
      query: route.query,
      body: route.body?.toString(),
      identity
    }
  );
};
