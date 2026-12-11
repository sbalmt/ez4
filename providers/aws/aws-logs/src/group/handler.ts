import type { StepContext, StepHandler } from '@ez4/state';
import type { Arn, OperationLogLine } from '@ez4/aws-common';
import type { LogGroupState, LogGroupResult, LogGroupParameters } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare } from '@ez4/utils';

import { createGroup, deleteGroup, tagGroup, untagGroup, canDeleteGroup, putLogRetention, deleteLogRetention } from './client';
import { LogGroupServiceName } from './types';

export const getLogGroupHandler = (): StepHandler<LogGroupState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: LogGroupState, current: LogGroupState) => {
  return !!candidate.result && candidate.result.groupArn === current.result?.groupArn;
};

const previewResource = (candidate: LogGroupState, current: LogGroupState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.groupName
  };
};

const replaceResource = async (candidate: LogGroupState, current: LogGroupState) => {
  if (current.result) {
    throw new ReplaceResourceError(LogGroupServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate);
};

const createResource = (candidate: LogGroupState): Promise<LogGroupResult> => {
  const { entryName, parameters } = candidate;

  return OperationLogger.logExecution(LogGroupServiceName, entryName, 'creation', async (logger) => {
    const { groupArn } = await createGroup(logger, parameters);

    await checkGeneralUpdates(logger, parameters.groupName, parameters);

    return {
      groupArn
    };
  });
};

const updateResource = async (candidate: LogGroupState, current: LogGroupState) => {
  const { entryName, result, parameters } = candidate;
  const { groupName } = parameters;

  return OperationLogger.logExecution(LogGroupServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(LogGroupServiceName, entryName);
    }

    await checkTagUpdates(logger, result.groupArn, parameters, current.parameters);
    await checkGeneralUpdates(logger, groupName, parameters, current.parameters);
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: LogGroupState, context: StepContext) => {
  const { entryName, parameters, result } = current;
  const { groupName } = parameters;

  if (result) {
    return OperationLogger.logExecution(LogGroupServiceName, entryName, 'deletion', async (logger) => {
      if (!context.force) {
        const canDelete = await canDeleteGroup(logger, groupName, parameters.retention);

        if (!canDelete) {
          context.addWarning(`Log group '${groupName}' has not reached its retention period; deletion may occur next time`);
          return;
        }
      }

      await deleteGroup(logger, groupName);
    });
  }
};

const checkTagUpdates = async (logger: OperationLogLine, policyArn: Arn, candidate: LogGroupParameters, current: LogGroupParameters) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagGroup(logger, policyArn, tags),
    (tags) => untagGroup(logger, policyArn, tags)
  );
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  groupName: string,
  candidate: LogGroupParameters,
  current?: LogGroupParameters
) => {
  if (candidate.retention === current?.retention) {
    return;
  }

  if (candidate.retention) {
    return putLogRetention(logger, groupName, candidate.retention);
  }

  return deleteLogRetention(logger, groupName);
};
