import type { StepContext, StepHandler } from '@ez4/state';
import type { OperationLogLine } from '@ez4/aws-common';
import type { IntegrationState, IntegrationResult, IntegrationParameters } from './types';

import { getFunctionAliasArn } from '@ez4/aws-function';
import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { GatewayProtocol } from '../gateway/types';
import { getGatewayId, getGatewayProtocol } from '../gateway/utils';
import { createIntegration, deleteIntegration, updateIntegration } from './client';
import { IntegrationServiceName } from './types';

export const getIntegrationHandler = (): StepHandler<IntegrationState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: IntegrationState, current: IntegrationState) => {
  return !!candidate.result && candidate.result.integrationId === current.result?.integrationId;
};

const previewResource = (candidate: IntegrationState, current: IntegrationState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  return changes.counts ? changes : undefined;
};

const replaceResource = async (candidate: IntegrationState, current: IntegrationState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(IntegrationServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: IntegrationState, context: StepContext): Promise<IntegrationResult> => {
  const { parameters } = candidate;

  return OperationLogger.logExecution(IntegrationServiceName, parameters.fromService, 'creation', async (logger) => {
    const apiId = getGatewayId(IntegrationServiceName, 'integration', context);
    const functionArn = getFunctionAliasArn(IntegrationServiceName, 'integration', context);
    const protocol = getGatewayProtocol(IntegrationServiceName, 'integration', context);

    const http = protocol === GatewayProtocol.Http;

    const response = await createIntegration(logger, apiId, {
      ...parameters,
      functionArn,
      http
    });

    return {
      apiId,
      integrationId: response.integrationId,
      functionArn
    };
  });
};

const updateResource = (candidate: IntegrationState, current: IntegrationState, context: StepContext) => {
  const { result, parameters } = candidate;
  const { fromService } = parameters;

  return OperationLogger.logExecution(IntegrationServiceName, fromService, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(IntegrationServiceName, fromService);
    }

    const integrationId = result.integrationId;

    const newFunctionArn = getFunctionAliasArn(IntegrationServiceName, integrationId, context);
    const oldFunctionArn = current.result?.functionArn ?? newFunctionArn;

    const newRequest = { ...candidate.parameters, functionArn: newFunctionArn };
    const oldRequest = { ...current.parameters, functionArn: oldFunctionArn };

    const protocol = getGatewayProtocol(IntegrationServiceName, 'integration', context);

    const hasUpdates = await checkGeneralUpdates(logger, result.apiId, integrationId, protocol, newRequest, oldRequest, context);

    if (!hasUpdates) {
      logger.markSkipped('No changes');
    }

    return {
      ...result,
      functionArn: newFunctionArn
    };
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: IntegrationState) => {
  const { result, parameters } = current;
  const { fromService } = parameters;

  if (result) {
    return OperationLogger.logExecution(IntegrationServiceName, fromService, 'deletion', async (logger) => {
      await deleteIntegration(logger, result.apiId, result.integrationId);
    });
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  apiId: string,
  integrationId: string,
  protocol: GatewayProtocol,
  candidate: IntegrationParameters,
  current: IntegrationParameters,
  context: StepContext
) => {
  const hasChanges = !deepEqual(candidate, current, {
    exclude: {
      fromService: true
    }
  });

  const hasUpdates = hasChanges || context.force;

  if (hasUpdates) {
    const http = protocol === GatewayProtocol.Http;

    await updateIntegration(logger, apiId, integrationId, {
      ...candidate,
      http
    });
  }

  return hasUpdates;
};
