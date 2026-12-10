import type { OperationLogLine } from '@ez4/aws-common';
import type { StepHandler } from '@ez4/state';
import type { AccessState, AccessResult, AccessParameters } from './types';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { createOriginAccess, updateOriginAccess, deleteOriginAccess, importOriginAccess } from './client';
import { AccessServiceName } from './types';

export const getAccessHandler = (): StepHandler<AccessState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: AccessState, current: AccessState) => {
  return !!candidate.result && candidate.result.accessId === current.result?.accessId;
};

const previewResource = (candidate: AccessState, current: AccessState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.accessName
  };
};

const replaceResource = async (candidate: AccessState, current: AccessState) => {
  if (current.result) {
    throw new ReplaceResourceError(AccessServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate);
};

const createResource = (candidate: AccessState): Promise<AccessResult> => {
  const { accessName } = candidate.parameters;

  return OperationLogger.logExecution(AccessServiceName, accessName, 'creation', async (logger) => {
    const importedOriginAccess = await importOriginAccess(logger, accessName);

    if (importedOriginAccess) {
      const { accessId } = importedOriginAccess;

      await updateOriginAccess(logger, accessId, candidate.parameters);

      return {
        accessId
      };
    }

    const { accessId } = await createOriginAccess(logger, candidate.parameters);

    return {
      accessId
    };
  });
};

const updateResource = async (candidate: AccessState, current: AccessState) => {
  const { result, parameters } = candidate;
  const { accessName } = parameters;

  return OperationLogger.logExecution(AccessServiceName, accessName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(AccessServiceName, accessName);
    }

    const hasUpdates = await checkGeneralUpdates(logger, result.accessId, parameters, current.parameters);

    if (!hasUpdates) {
      logger.markSkipped('No changes');
    }
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: AccessState) => {
  const { parameters, result } = current;
  const { accessName } = parameters;

  if (result) {
    return OperationLogger.logExecution(AccessServiceName, accessName, 'deletion', async (logger) => {
      await deleteOriginAccess(logger, result.accessId);
    });
  }
};

const checkGeneralUpdates = async (logger: OperationLogLine, accessId: string, candidate: AccessParameters, current: AccessParameters) => {
  const hasChanges = !deepEqual(candidate, current);

  if (hasChanges) {
    await updateOriginAccess(logger, accessId, candidate);
  }

  return hasChanges;
};
