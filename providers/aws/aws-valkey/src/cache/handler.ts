import type { OperationLogLine } from '@ez4/aws-common';
import type { StepContext, StepHandler } from '@ez4/state';
import type { CacheState, CacheResult, CacheParameters } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare } from '@ez4/utils';

import { importCache, createCache, deleteCache, tagCache, untagCache } from './client';
import { CacheServiceName } from './types';

export const getCacheHandler = (): StepHandler<CacheState> => ({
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
  return !!candidate.result && candidate.result.cacheArn === current.result?.cacheArn;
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
    name: target.name
  };
};

const replaceResource = async (candidate: CacheState, current: CacheState) => {
  if (current.result) {
    throw new ReplaceResourceError(CacheServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate);
};

const createResource = (candidate: CacheState): Promise<CacheResult> => {
  const { entryName, parameters } = candidate;

  return OperationLogger.logExecution(CacheServiceName, entryName, 'creation', async (logger) => {
    const { cacheArn, readerEndpoint, writerEndpoint } =
      (await importCache(logger, parameters.name)) ?? (await createCache(logger, parameters));

    return {
      cacheArn,
      readerEndpoint,
      writerEndpoint
    };
  });
};

const updateResource = async (candidate: CacheState, current: CacheState) => {
  const { entryName, result, parameters } = candidate;

  return OperationLogger.logExecution(CacheServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(CacheServiceName, entryName);
    }

    await checkTagUpdates(logger, result.cacheArn, parameters, current.parameters);
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: CacheState, context: StepContext) => {
  const { entryName, result, parameters } = current;
  const { name, allowDeletion } = parameters;

  if (result) {
    return OperationLogger.logExecution(CacheServiceName, entryName, 'deletion', async (logger) => {
      if (!allowDeletion && !context.force) {
        context.addWarning(`Deletion of cache '${name}' is denied`);
        return;
      }

      await deleteCache(logger, name);
    });
  }
};

const checkTagUpdates = async (logger: OperationLogLine, cacheArn: string, candidate: CacheParameters, current: CacheParameters) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagCache(logger, cacheArn, tags),
    (tags) => untagCache(logger, cacheArn, tags)
  );
};
