import type { OperationLogLine } from '@ez4/aws-common';
import type { StepContext, StepHandler } from '@ez4/state';
import type { ParameterParameters, ParameterResult, ParameterState } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual, hashData } from '@ez4/utils';

import { createParameter, deleteParameter, tagParameter, untagParameter, updateParameter } from './client';
import { ParameterServiceName } from './types';

export const getParameterHandler = (): StepHandler<ParameterState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: ParameterState, current: ParameterState) => {
  return !!candidate.result && candidate.result.name === current.result?.name;
};

const previewResource = (candidate: ParameterState, current: ParameterState) => {
  const target = candidate.parameters;
  const source = current.parameters;

  const changes = deepCompare(
    {
      ...target,
      valueHash: hashData(target.getParameterValue()),
      dependencies: candidate.dependencies
    },
    {
      ...source,
      valueHash: current.result?.valueHash,
      dependencies: current.dependencies
    }
  );

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.name
  };
};

const replaceResource = async (candidate: ParameterState, current: ParameterState) => {
  if (current.result) {
    throw new ReplaceResourceError(ParameterServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate);
};

const createResource = (candidate: ParameterState): Promise<ParameterResult> => {
  const { entryName, parameters } = candidate;

  return OperationLogger.logExecution(ParameterServiceName, entryName, 'creation', async (logger) => {
    const value = parameters.getParameterValue();

    const { name } = await createParameter(logger, { ...parameters, value });

    return {
      valueHash: hashData(value),
      name
    };
  });
};

const updateResource = (candidate: ParameterState, current: ParameterState): Promise<ParameterResult> => {
  const { entryName, parameters, result } = candidate;

  return OperationLogger.logExecution(ParameterServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(ParameterServiceName, entryName);
    }

    await checkTagUpdates(logger, result.name, parameters, current.parameters);

    return result;
  });
};

const rolloutResource = (candidate: ParameterState, current: ParameterState): Promise<ParameterResult> => {
  const { entryName, parameters, result } = candidate;

  return OperationLogger.logExecution(ParameterServiceName, entryName, 'rollout', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(ParameterServiceName, entryName);
    }

    return checkGeneralUpdates(logger, result, parameters, current);
  });
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: ParameterState, context: StepContext) => {
  const { entryName, result, parameters } = current;

  if (result) {
    return OperationLogger.logExecution(ParameterServiceName, entryName, 'deletion', async (logger) => {
      const { allowDeletion } = parameters;

      if (!allowDeletion && !context.force) {
        context.addWarning(`Deletion of parameter '${result.name}' is denied`);
        return;
      }

      await deleteParameter(logger, result.name);
    });
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  result: ParameterResult,
  candidate: ParameterParameters,
  current: ParameterState
) => {
  const value = candidate.getParameterValue();

  const valueHash = hashData(value);

  const oldUpdates = { ...current.parameters, valueHash: current.result?.valueHash };
  const newUpdates = { ...candidate, valueHash };

  const hasChanges = !deepEqual(newUpdates, oldUpdates, {
    exclude: {
      getParameterValue: true,
      tags: true,
      allowDeletion: true,
      ttl: true
    }
  });

  if (hasChanges) {
    await updateParameter(logger, {
      ...candidate,
      value
    });

    return {
      ...result,
      valueHash
    };
  }

  return result;
};

const checkTagUpdates = async (
  logger: OperationLogLine,
  parameterName: string,
  candidate: ParameterParameters,
  current: ParameterParameters
) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagParameter(logger, parameterName, tags),
    (tags) => untagParameter(logger, parameterName, tags)
  );
};
