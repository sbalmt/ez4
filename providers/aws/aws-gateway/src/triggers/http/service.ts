import type { ConnectResourceEvent, DeployOptions, EventContext, PrepareResourceEvent, ServiceEvent } from '@ez4/project/library';
import type { HttpService } from '@ez4/gateway/library';
import type { EntryStates } from '@ez4/state';
import type { GatewayState } from '../../gateway/types';

import { getServiceName, isLinkedContextVpcRequired, linkServiceContext } from '@ez4/project/library';
import { getCorsConfiguration, isHttpMcpRoute, isHttpService } from '@ez4/gateway/library';
import { createLogGroup, createLogPolicy } from '@ez4/aws-logs';
import { getFunctionState } from '@ez4/aws-function';
import { isRoleState } from '@ez4/aws-identity';

import { createStage } from '../../stage/service';
import { createRoute } from '../../route/service';
import { createGateway } from '../../gateway/service';
import { GatewayProtocol } from '../../gateway/types';
import { getDisplayName, getInternalName, getMcpInternalName } from '../utils/name';
import { getIntegrationMcpRequestFunction, getIntegrationRequestFunction } from '../integration';
import { getAuthorizerFunction } from '../authorizer';
import { prepareLinkedClient } from './client';
import { RoleMissingError } from '../errors';

export const prepareHttpLinkedService = (event: ServiceEvent) => {
  const { service, options, context } = event;

  if (isHttpService(service)) {
    return prepareLinkedClient(context, service, options);
  }

  return null;
};

export const prepareHttpServices = (event: PrepareResourceEvent) => {
  const { state, service, options, context } = event;

  if (isHttpService(service)) {
    const { name, displayName, routes, cors, labels } = service;
    const { branchName, tags } = options;

    const gatewayState = createGateway(state, {
      gatewayId: getServiceName(service, options),
      gatewayName: getDisplayName(displayName ?? name, branchName),
      description: labels?.description ?? labels?.summary,
      cors: cors && getCorsConfiguration(routes, cors),
      protocol: GatewayProtocol.Http,
      tags
    });

    const logGroupState = createAccessLog(state, service, gatewayState, options);

    createStage(state, gatewayState, logGroupState, {
      autoDeploy: true
    });

    createRoutes(state, service, gatewayState, options, context);

    context.setServiceState(service, options, gatewayState);

    return true;
  }

  return false;
};

export const connectHttpServices = (event: ConnectResourceEvent) => {
  const { state, service, options, context } = event;

  if (isHttpService(service)) {
    if (!context.role || !isRoleState(context.role)) {
      throw new RoleMissingError();
    }

    for (const route of service.routes) {
      const { disabled, authorizer } = route;

      if (disabled) {
        continue;
      }

      if (isHttpMcpRoute(route)) {
        const handlerName = getMcpInternalName(service, route);
        const handlerState = getFunctionState(context, handlerName, options);

        linkServiceContext(state, handlerState.entryId, service.context);

        if (route.tools.some(({ handler }) => handler.isolated) && !handlerState.parameters.vpc) {
          handlerState.parameters.vpc = isLinkedContextVpcRequired(
            service.context,
            route.tools.reduce((services, { handler }) => {
              return { ...services, ...handler.provider?.services };
            }, {})
          );
        }
      } else {
        const { handler } = route;
        const handlerName = getInternalName(service, handler.name);
        const handlerState = getFunctionState(context, handlerName, options);

        linkServiceContext(state, handlerState.entryId, service.context);

        if (!handlerState.parameters.vpc && handler.isolated) {
          handlerState.parameters.vpc = isLinkedContextVpcRequired(service.context, handler.provider?.services);
        }
      }

      if (authorizer) {
        const authorizerName = getInternalName(service, authorizer.name);
        const authorizerState = getFunctionState(context, authorizerName, options);

        linkServiceContext(state, authorizerState.entryId, service.context);

        if (!authorizerState.parameters.vpc && authorizer.isolated) {
          authorizerState.parameters.vpc = isLinkedContextVpcRequired(service.context, authorizer.provider?.services);
        }
      }
    }
  }
};

const createAccessLog = (state: EntryStates, service: HttpService, gatewayState: GatewayState, options: DeployOptions) => {
  const { access } = service;
  const { tags } = options;

  if (!access?.logRetention) {
    return undefined;
  }

  const logGroupState = createLogGroup(state, {
    dependencies: [gatewayState.entryId],
    groupName: getServiceName(service, options),
    retention: access.logRetention,
    tags
  });

  createLogPolicy(state, logGroupState, gatewayState, {
    fromService: getServiceName(service, options),
    policyGetter: () => {
      return {
        service: 'apigateway.amazonaws.com'
      };
    }
  });

  return logGroupState;
};

const createRoutes = (
  state: EntryStates,
  service: HttpService,
  gatewayState: GatewayState,
  options: DeployOptions,
  context: EventContext
) => {
  for (const route of service.routes) {
    if (route.disabled) {
      continue;
    }

    const integrationState = isHttpMcpRoute(route)
      ? getIntegrationMcpRequestFunction(state, service, gatewayState, route, options, context)
      : getIntegrationRequestFunction(state, service, gatewayState, route, options, context);

    const authorizerState = getAuthorizerFunction(state, service, gatewayState, route, options, context);

    createRoute(state, gatewayState, integrationState, authorizerState, {
      routePath: route.path
    });
  }
};
