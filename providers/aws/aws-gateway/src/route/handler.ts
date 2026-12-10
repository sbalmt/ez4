import type { StepContext, StepHandler } from '@ez4/state';
import type { OperationLogLine } from '@ez4/aws-common';
import type { RouteState, RouteResult, RouteParameters } from './types';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { getGatewayId } from '../gateway/utils';
import { getIntegrationId } from '../integration/utils';
import { tryGetAuthorizerId } from '../authorizer/utils';
import { importRoute, createRoute, deleteRoute, updateRoute } from './client';
import { RouteServiceName } from './types';

export const getRouteHandler = (): StepHandler<RouteState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: RouteState, current: RouteState) => {
  return !!candidate.result && candidate.result.routeId === current.result?.routeId;
};

const previewResource = (candidate: RouteState, current: RouteState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.routePath ?? source.routePath
  };
};

const replaceResource = async (candidate: RouteState, current: RouteState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(RouteServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: RouteState, context: StepContext): Promise<RouteResult> => {
  const { parameters } = candidate;

  return OperationLogger.logExecution(RouteServiceName, parameters.routePath, 'creation', async (logger) => {
    const apiId = getGatewayId(RouteServiceName, 'route', context);
    const integrationId = getIntegrationId(RouteServiceName, 'route', context);
    const authorizerId = tryGetAuthorizerId(context);

    const response =
      (await importRoute(logger, apiId, parameters.routePath)) ??
      (await createRoute(logger, apiId, {
        ...parameters,
        integrationId,
        authorizerId
      }));

    return {
      routeId: response.routeId,
      routeArn: response.routeArn,
      integrationId,
      authorizerId,
      apiId
    };
  });
};

const updateResource = (candidate: RouteState, current: RouteState, context: StepContext) => {
  const { result, parameters } = candidate;
  const { routePath } = parameters;

  return OperationLogger.logExecution(RouteServiceName, routePath, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(RouteServiceName, routePath);
    }

    const newAuthorizerId = tryGetAuthorizerId(context);
    const oldAuthorizerId = current.result?.authorizerId;

    const newIntegrationId = getIntegrationId(RouteServiceName, result.routeId, context);
    const oldIntegrationId = current.result?.integrationId ?? newIntegrationId;

    const newRequest = {
      ...candidate.parameters,
      integrationId: newIntegrationId,
      authorizerId: newAuthorizerId
    };

    const oldRequest = {
      ...current.parameters,
      integrationId: oldIntegrationId,
      authorizerId: oldAuthorizerId
    };

    const hasUpdates = await checkGeneralUpdates(logger, result.apiId, result.routeId, newRequest, oldRequest);

    if (!hasUpdates) {
      logger.markSkipped('No changes');
    }

    return {
      ...result,
      integrationId: newIntegrationId,
      authorizerId: newAuthorizerId
    };
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: RouteState) => {
  const { result, parameters } = current;
  const { routePath } = parameters;

  if (result) {
    return OperationLogger.logExecution(RouteServiceName, routePath, 'deletion', async (logger) => {
      await deleteRoute(logger, result.apiId, result.routeId);
    });
  }
};

const checkGeneralUpdates = async <T extends RouteParameters>(
  logger: OperationLogLine,
  apiId: string,
  routeId: string,
  candidate: T,
  current: T
) => {
  const hasChanges = !deepEqual(candidate, current);

  if (hasChanges) {
    await updateRoute(logger, apiId, routeId, candidate);
  }

  return hasChanges;
};
