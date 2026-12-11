import type { Arn, OperationLogLine } from '@ez4/aws-common';
import type { StepContext, StepHandler } from '@ez4/state';
import type { ClusterState, ClusterResult, ClusterParameters } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { importCluster, createCluster, updateCluster, deleteCluster, tagCluster, untagCluster, updateDeletion } from './client';
import { ClusterServiceName } from './types';

export const getClusterHandler = (): StepHandler<ClusterState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: ClusterState, current: ClusterState) => {
  return !!candidate.result && candidate.result.clusterArn === current.result?.clusterArn;
};

const previewResource = (candidate: ClusterState, current: ClusterState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.clusterName
  };
};

const replaceResource = async (candidate: ClusterState, current: ClusterState) => {
  if (current.result) {
    throw new ReplaceResourceError(ClusterServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate);
};

const createResource = (candidate: ClusterState): Promise<ClusterResult> => {
  const { clusterName } = candidate.parameters;

  return OperationLogger.logExecution(ClusterServiceName, candidate.entryName, 'creation', async (logger) => {
    const response = (await importCluster(logger, clusterName)) ?? (await createCluster(logger, candidate.parameters));

    const { clusterArn, writerEndpoint, readerEndpoint, secretArn } = response;

    return {
      clusterArn,
      writerEndpoint,
      readerEndpoint,
      secretArn
    };
  });
};

const updateResource = (candidate: ClusterState, current: ClusterState): Promise<ClusterResult> => {
  const { entryName, result, parameters } = candidate;
  const { clusterName } = parameters;

  return OperationLogger.logExecution(ClusterServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(ClusterServiceName, entryName);
    }

    await checkDeletionUpdates(logger, clusterName, parameters, current.parameters);
    await checkTagUpdates(logger, result.clusterArn, parameters, current.parameters);

    return checkGeneralUpdates(logger, clusterName, result, parameters, current.parameters);
  });
};

const rolloutResource = (_candidate: ClusterState, _current: ClusterState, _context: StepContext) => {
  return undefined;
};

const cleanupResource = (_candidate: ClusterState, _current: ClusterState, _context: StepContext) => {
  return undefined;
};

const deleteResource = async (current: ClusterState, context: StepContext) => {
  const { entryName, result, parameters } = current;
  const { clusterName, branchMode, allowDeletion } = parameters;

  if (result) {
    return OperationLogger.logExecution(ClusterServiceName, entryName, 'deletion', async (logger) => {
      if (!branchMode) {
        // Removal in branch mode shouldn't remove the cluster.
        return;
      }

      if (!allowDeletion && !context.force) {
        context.addWarning(`Deletion of cluster '${clusterName}' is denied`);
        return;
      }

      if (!allowDeletion) {
        await updateDeletion(logger, clusterName, true);
      }

      await deleteCluster(logger, clusterName);
    });
  }
};

const checkDeletionUpdates = async (
  logger: OperationLogLine,
  clusterName: string,
  candidate: ClusterParameters,
  current: ClusterParameters
) => {
  const allowDeletion = !!candidate.allowDeletion;

  if (allowDeletion !== !!current.allowDeletion) {
    await updateDeletion(logger, clusterName, allowDeletion);
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  clusterName: string,
  result: ClusterResult,
  candidate: ClusterParameters,
  current: ClusterParameters
) => {
  const hasChanges = !deepEqual(candidate, current, {
    exclude: {
      clusterName: true,
      tags: true
    }
  });

  if (hasChanges) {
    return updateCluster(logger, clusterName, candidate);
  }

  return result;
};

const checkTagUpdates = async (logger: OperationLogLine, clusterArn: Arn, candidate: ClusterParameters, current: ClusterParameters) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagCluster(logger, clusterArn, tags),
    (tags) => untagCluster(logger, clusterArn, tags)
  );
};
