import type { StepContext, StepHandler } from '@ez4/state';
import type { OperationLogLine } from '@ez4/aws-common';
import type { AuthorizerState, AuthorizerResult, AuthorizerParameters } from './types';

import { getFunctionAliasArn } from '@ez4/aws-function';
import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { GatewayProtocol } from '../gateway/types';
import { getGatewayId, getGatewayProtocol } from '../gateway/utils';
import { createAuthorizer, deleteAuthorizer, updateAuthorizer } from './client';
import { AuthorizerServiceName } from './types';

export const getAuthorizerHandler = (): StepHandler<AuthorizerState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: AuthorizerState, current: AuthorizerState) => {
  return !!candidate.result && candidate.result.authorizerId === current.result?.authorizerId;
};

const previewResource = (candidate: AuthorizerState, current: AuthorizerState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  return changes.counts ? changes : undefined;
};

const replaceResource = async (candidate: AuthorizerState, current: AuthorizerState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(AuthorizerServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: AuthorizerState, context: StepContext): Promise<AuthorizerResult> => {
  const { parameters } = candidate;

  return OperationLogger.logExecution(AuthorizerServiceName, parameters.name, 'creation', async (logger) => {
    const apiId = getGatewayId(AuthorizerServiceName, 'authorizer', context);
    const functionArn = getFunctionAliasArn(AuthorizerServiceName, 'authorizer', context);
    const protocol = getGatewayProtocol(AuthorizerServiceName, 'authorizer', context);

    const http = protocol === GatewayProtocol.Http;

    const response = await createAuthorizer(logger, apiId, {
      ...parameters,
      functionArn,
      http
    });

    return {
      apiId,
      authorizerId: response.authorizerId,
      functionArn
    };
  });
};

const updateResource = (candidate: AuthorizerState, current: AuthorizerState, context: StepContext): Promise<AuthorizerResult> => {
  const { result, parameters } = candidate;
  const { name } = parameters;

  return OperationLogger.logExecution(AuthorizerServiceName, name, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(AuthorizerServiceName, name);
    }

    const authorizerId = result.authorizerId;

    const newFunctionArn = getFunctionAliasArn(AuthorizerServiceName, authorizerId, context);
    const oldFunctionArn = current.result?.functionArn ?? newFunctionArn;

    const newRequest = { ...parameters, functionArn: newFunctionArn };
    const oldRequest = { ...current.parameters, functionArn: oldFunctionArn };

    const protocol = getGatewayProtocol(AuthorizerServiceName, 'authorizer', context);

    const hasUpdates = await checkGeneralUpdates(logger, result.apiId, authorizerId, protocol, newRequest, oldRequest, context);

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

const deleteResource = async (current: AuthorizerState) => {
  const { result, parameters } = current;

  if (result) {
    return OperationLogger.logExecution(AuthorizerServiceName, parameters.name, 'deletion', async (logger) => {
      await deleteAuthorizer(logger, result.apiId, result.authorizerId);
    });
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  apiId: string,
  authorizerId: string,
  protocol: GatewayProtocol,
  candidate: AuthorizerParameters,
  current: AuthorizerParameters,
  context: StepContext
) => {
  const hasChanges = !deepEqual(candidate, current);

  const hasUpdates = hasChanges || context.force;

  if (hasUpdates) {
    const http = protocol === GatewayProtocol.Http;

    await updateAuthorizer(logger, apiId, authorizerId, {
      ...candidate,
      http
    });
  }

  return hasUpdates;
};
