import type { OperationLogLine } from '@ez4/aws-common';
import type { StepHandler } from '@ez4/state';
import type { CacheState, CacheResult, CacheParameters } from './types';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { createCachePolicy, updateCachePolicy, deleteCachePolicy, importCachePolicy } from './client';
import { CacheServiceName } from './types';

export const getPolicyHandler = (): StepHandler<CacheState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: CacheState, current: CacheState) => {
  return !!candidate.result && candidate.result.policyId === current.result?.policyId;
};

const previewResource = (candidate: CacheState, current: CacheState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.policyName
  };
};

const replaceResource = async (candidate: CacheState, current: CacheState) => {
  if (current.result) {
    throw new ReplaceResourceError(CacheServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate);
};

const createResource = (candidate: CacheState): Promise<CacheResult> => {
  const { policyName } = candidate.parameters;

  return OperationLogger.logExecution(CacheServiceName, policyName, 'creation', async (logger) => {
    const importedCachePolicy = await importCachePolicy(logger, policyName);

    if (importedCachePolicy) {
      const { policyId } = importedCachePolicy;

      await updateCachePolicy(logger, policyId, candidate.parameters);

      return {
        policyId
      };
    }

    const { policyId } = await createCachePolicy(logger, candidate.parameters);

    return {
      policyId
    };
  });
};

const updateResource = async (candidate: CacheState, current: CacheState) => {
  const { result, parameters } = candidate;
  const { policyName } = parameters;

  return OperationLogger.logExecution(CacheServiceName, policyName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(CacheServiceName, policyName);
    }

    const hasUpdates = await checkGeneralUpdates(logger, result.policyId, parameters, current.parameters);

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

const deleteResource = async (current: CacheState) => {
  const { parameters, result } = current;
  const { policyName } = parameters;

  if (result) {
    return OperationLogger.logExecution(CacheServiceName, policyName, 'deletion', async (logger) => {
      await deleteCachePolicy(logger, result.policyId);
    });
  }
};

const checkGeneralUpdates = async (logger: OperationLogLine, policyId: string, candidate: CacheParameters, current: CacheParameters) => {
  const hasChanges = !deepEqual(candidate, current);

  if (hasChanges) {
    await updateCachePolicy(logger, policyId, candidate);
  }

  return hasChanges;
};
