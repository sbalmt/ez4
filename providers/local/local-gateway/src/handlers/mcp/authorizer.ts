import type { EmulateServiceContext, EmulatorResponse, ServeOptions } from '@ez4/project/library';
import type { HttpService } from '@ez4/gateway/library';
import type { Http } from '@ez4/gateway';
import type { MatchingMcpRoute } from '../../utils/route';

import { HttpError } from '@ez4/gateway';

import { reconstructGatewayError } from '../../utils/errors';
import { getHttpErrorResponse } from '../../utils/http/response';
import { invokeGatewayModule } from '../../utils/module';

export const processMcpAuthorization = async (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute
): Promise<Http.AuthResponse | EmulatorResponse | undefined> => {
  const { authorizer } = route;

  if (!authorizer) {
    return undefined;
  }

  const { provider } = authorizer;

  try {
    return await invokeGatewayModule<Http.AuthResponse | EmulatorResponse | undefined>(
      options,
      context,
      {
        handler: authorizer,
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
          name: 'makeMcpAuthorizerInvoker',
          options: {
            request: authorizer.request,
            preferences: route.preferences ?? service.defaults?.preferences
          }
        }
      },
      {
        method: route.method,
        path: route.path,
        headers: route.headers,
        parameters: route.parameters,
        query: route.query
      }
    );
  } catch (error) {
    if (error instanceof HttpError) {
      return getHttpErrorResponse(error);
    }

    throw error;
  }
};
