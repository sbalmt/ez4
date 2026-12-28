import type { EmulateServiceContext, ServeOptions } from '@ez4/project/library';
import type { WsService } from '@ez4/gateway/library';
import type { WsProviderMessage } from '@ez4/server';
import type { Ws } from '@ez4/gateway';

import { HttpError } from '@ez4/gateway';

import { reconstructGatewayError } from '../../utils/errors';
import { getWsErrorResponse } from '../../utils/ws/response';
import { invokeGatewayModule } from '../../utils/module';

export const processWsMessage = async (
  service: WsService,
  options: ServeOptions,
  context: EmulateServiceContext,
  message: WsProviderMessage,
  identity?: Ws.Identity
) => {
  const { message: route, defaults, services } = service;
  const { handler } = route;

  const targetMiddlewares = [...(defaults?.middlewares ?? []), ...(route.middlewares ?? [])];
  const targetPreferences = route.preferences ?? defaults?.preferences;

  try {
    return await invokeGatewayModule<string | undefined>(
      options,
      context,
      {
        handler,
        middlewares: targetMiddlewares,
        listener: route.listener ?? defaults?.listener,
        timeout: route.timeout ?? defaults?.timeout,
        memory: route.memory ?? defaults?.memory,
        errors: reconstructGatewayError,
        services,
        variables: {
          ...service.variables,
          ...route.variables
        },
        invoker: {
          name: 'makeWsMessageInvoker',
          options: {
            preferences: targetPreferences,
            response: handler.response,
            request: handler.request
          }
        }
      },
      {
        connectionId: message.client.id,
        body: message.body.toString(),
        identity
      }
    );
  } catch (error) {
    if (error instanceof HttpError) {
      return getWsErrorResponse(error);
    }

    throw error;
  }
};
