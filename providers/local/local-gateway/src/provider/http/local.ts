import type { EmulateServiceContext, EmulatorRequestEvent, ServeOptions, ServiceEmulator } from '@ez4/project/library';
import type { HttpService } from '@ez4/gateway/library';
import type { HttpProviderRequest } from '@ez4/server';
import type { Http } from '@ez4/gateway';
import type { MatchingRoute } from '../../utils/route';

import { ProviderType, registerProvider as registerServerProvider, unregisterProvider as unregisterServerProvider } from '@ez4/server';
import { getClientOperations, getCorsConfiguration } from '@ez4/gateway/library';
import { HttpError, HttpForbiddenError, HttpNotFoundError } from '@ez4/gateway';
import { assertRequiredPermissions, resolveTraceId } from '@ez4/gateway/utils';
import { getServiceName } from '@ez4/project/library';

import { HttpManifest } from '../../service/manifest/http';
import { getHttpErrorResponse } from '../../utils/http/response';
import { buildRoutes, getMatchingRoute, RouteType } from '../../utils/route';
import { processHttpAuthorization } from '../../handlers/http/authorizer';
import { processMcpAuthorization } from '../../handlers/mcp/authorizer';
import { processHttpRequest } from '../../handlers/http/request';
import { processMcpRequest } from '../../handlers/mcp/request';

export const registerHttpLocalService = (service: HttpService, options: ServeOptions, context: EmulateServiceContext): ServiceEmulator => {
  const { name: resourceName } = service;

  const httpCors = service.cors && getCorsConfiguration(service.routes, service.cors);
  const routes = buildRoutes(service);

  const identifier = getServiceName(resourceName, options);

  const clientOptions = {
    operations: getClientOperations(service),
    host: options.serviceAddress,
    identifier
  };

  const handleRequest = async (request: EmulatorRequestEvent) => {
    const methodRoutes = { ...routes.ANY, ...routes[request.method] };

    const traceId = resolveTraceId(request.headers?.['x-trace-id']);

    const route = getMatchingRoute(methodRoutes, {
      ...request,
      headers: {
        ...request.headers,
        'x-trace-id': traceId
      }
    });

    try {
      if (!route) {
        throw new HttpNotFoundError();
      }

      if (!route.authorizer) {
        assertRequiredPermissions(undefined, route.permissions);

        return await processRoute(service, options, context, route);
      }

      const authorization = await processAuthorization(service, options, context, route);

      if (authorization && 'status' in authorization) {
        return authorization;
      }

      const identity = authorization?.identity;

      if (identity) {
        assertRequiredPermissions(authorization.permissions, route.permissions);

        return await processRoute(service, options, context, route, authorization.permissions, identity);
      }

      return getHttpErrorResponse(new HttpForbiddenError(), undefined, traceId);
      //
    } catch (error) {
      if (error instanceof HttpError) {
        return getHttpErrorResponse(error, undefined, traceId);
      }

      throw error;
    }
  };

  return {
    type: 'Gateway',
    name: resourceName,
    options: service.options,
    identifier,
    manifestHandler: () => {
      return HttpManifest.build(service);
    },
    exportDescriptor: () => {
      return {
        name: 'makeService',
        module: '@ez4/local-gateway/worker',
        options: {
          ...clientOptions,
          name: resourceName
        }
      };
    },
    bootstrapHandler: () => {
      registerServerProvider(identifier, {
        type: ProviderType.Http,
        cors: httpCors,
        requestHandler: (request) => {
          return handleRequest(getRequestEvent(request));
        }
      });
    },
    shutdownHandler: () => {
      unregisterServerProvider(identifier);
    }
  };
};

const getRequestEvent = (request: HttpProviderRequest): EmulatorRequestEvent => {
  const { method, path, headers = {}, query = {}, body } = request;

  return {
    method,
    path,
    headers,
    query,
    body: body === undefined || Buffer.isBuffer(body) ? body : Buffer.from(body)
  };
};

const processAuthorization = (service: HttpService, options: ServeOptions, context: EmulateServiceContext, route: MatchingRoute) => {
  if (route.type === RouteType.Mcp) {
    return processMcpAuthorization(service, options, context, route);
  }

  return processHttpAuthorization(service, options, context, route);
};

const processRoute = (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingRoute,
  permissions?: string[],
  identity?: Http.Identity
) => {
  if (route.type === RouteType.Mcp) {
    return processMcpRequest(service, options, context, route, permissions, identity);
  }

  return processHttpRequest(service, options, context, route, identity);
};
