import type { EmulateServiceContext, ServeOptions } from '@ez4/project/library';
import type { WsService } from '@ez4/gateway/library';
import type { WsProviderConnection } from '@ez4/server';
import type { Ws } from '@ez4/gateway';

import { reconstructGatewayError } from '../../utils/errors';
import { invokeGatewayModule } from '../../utils/module';

export const enum WsConnectionType {
  Connect = 'connect',
  Disconnect = 'disconnect'
}

export const processWsConnection = async (
  service: WsService,
  options: ServeOptions,
  context: EmulateServiceContext,
  type: WsConnectionType,
  connection: WsProviderConnection,
  identity?: Ws.Identity
) => {
  const { services, connect, disconnect, defaults } = service;

  const target = type === WsConnectionType.Connect ? connect : disconnect;

  const { handler } = target;

  const targetMiddlewares = [...(defaults?.middlewares ?? []), ...(target.middlewares ?? [])];
  const targetPreferences = target.preferences ?? defaults?.preferences;

  await invokeGatewayModule(
    options,
    context,
    {
      handler,
      middlewares: targetMiddlewares,
      listener: target.listener ?? defaults?.listener,
      timeout: target.timeout ?? defaults?.timeout,
      memory: target.memory ?? defaults?.memory,
      errors: reconstructGatewayError,
      services,
      variables: {
        ...service.variables,
        ...target.variables
      },
      invoker: {
        name: 'makeWsConnectionInvoker',
        options: {
          preferences: targetPreferences,
          request: handler.request
        }
      }
    },
    {
      identity,
      connectionId: connection.id,
      ...(type === WsConnectionType.Connect && {
        headers: connection.headers,
        query: connection.query
      })
    }
  );
};
