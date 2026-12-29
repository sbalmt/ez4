import type { AuthHandler, HttpHandler, HttpErrors, HttpPreferences, HttpService, McpTool } from '@ez4/gateway/library';
import type { DeclarationLabels, ServiceListener, ServiceMiddleware } from '@ez4/common/library';
import type { EmulatorRequestEvent, LinkedVariables } from '@ez4/project/library';

import { RouteCatchAll, isCatchAllRoute } from '@ez4/gateway/library';

export const enum RouteType {
  Http = 'http',
  Mcp = 'mcp'
}

type BaseRouteData = {
  disabled?: boolean;
  permissions?: string[];
  preferences?: HttpPreferences;
  variables?: LinkedVariables | null;
  authorizer?: AuthHandler | null;
  middlewares?: ServiceMiddleware[];
  listener?: ServiceListener | null;
  timeout?: number;
  memory?: number;
};

export type RouteData = BaseRouteData & {
  type: RouteType.Http;
  httpErrors?: HttpErrors | null;
  handler: HttpHandler;
};

export type McpRouteData = BaseRouteData & {
  type: RouteType.Mcp;
  name: string;
  labels?: DeclarationLabels;
  mcpErrors?: string[];
  tools: McpTool[];
};

export type MatchingHttpRoute = RouteData &
  EmulatorRequestEvent & {
    parameters?: Record<string, string>;
  };

export type MatchingMcpRoute = McpRouteData &
  EmulatorRequestEvent & {
    parameters?: Record<string, string>;
  };

export type MatchingRoute = MatchingHttpRoute | MatchingMcpRoute;

export const buildRoutes = (service: HttpService) => {
  const routes: Record<string, Record<string, RouteData | McpRouteData>> = {
    ANY: {}
  };

  const defaultPreferences = service.defaults?.preferences;

  for (const route of service.routes) {
    if (route.disabled) {
      continue;
    }

    const [method, path] = route.path.split(' ', 2);

    routes[method] ??= {};

    if ('tools' in route) {
      routes[method][path] = {
        type: RouteType.Mcp,
        name: route.name,
        permissions: route.permissions,
        preferences: route.preferences ?? defaultPreferences,
        variables: route.variables,
        authorizer: route.authorizer,
        middlewares: route.middlewares,
        listener: route.listener,
        mcpErrors: route.mcpErrors,
        labels: route.labels,
        tools: route.tools,
        timeout: route.timeout,
        memory: route.memory
      };

      continue;
    }

    routes[method][path] = {
      type: RouteType.Http,
      permissions: route.permissions,
      preferences: route.preferences ?? defaultPreferences,
      httpErrors: route.httpErrors,
      variables: route.variables,
      authorizer: route.authorizer,
      middlewares: route.middlewares,
      listener: route.listener,
      handler: route.handler,
      timeout: route.timeout,
      memory: route.memory
    };
  }

  return routes;
};

export const getMatchingRoute = <T>(routes: Record<string, T>, request: EmulatorRequestEvent) => {
  for (const pattern in routes) {
    const route = matchRoutePath(pattern, request.path);

    if (route) {
      return {
        ...routes[pattern],
        ...request,
        ...route
      };
    }
  }

  return undefined;
};

const matchRoutePath = (pattern: string, path: string) => {
  const patternParts = pattern.split('/').filter((part) => !!part);
  const pathParts = path.split('/').filter((part) => !!part);

  const isCatchAll = isCatchAllRoute(pattern);

  if (isCatchAll ? pathParts.length < patternParts.length : patternParts.length !== pathParts.length) {
    return undefined;
  }

  const parameters: Record<string, string> = {};

  for (let index = 0; index < patternParts.length; index++) {
    const patternPart = patternParts[index];
    const pathPart = pathParts[index];

    if (patternPart.startsWith('{') && patternPart.endsWith('}')) {
      const parameterName = patternPart.slice(1, -1);

      if (patternPart !== RouteCatchAll) {
        parameters[parameterName] = pathPart;
        continue;
      }

      break;
    }

    if (patternPart !== pathPart) {
      return undefined;
    }
  }

  return {
    parameters
  };
};
