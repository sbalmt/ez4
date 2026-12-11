import type { StepContext, StepHandler } from '@ez4/state';
import type { OperationLogLine } from '@ez4/aws-common';
import type { ScheduleState, ScheduleResult, ScheduleParameters } from './types';

import { deepCompare, deepEqual } from '@ez4/utils';
import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { getFunctionAliasArn } from '@ez4/aws-function';
import { getRoleArn } from '@ez4/aws-identity';

import { tryGetGroupName } from '../group/utils';
import { createSchedule, deleteSchedule, updateSchedule } from './client';
import { ScheduleServiceName } from './types';

export const getScheduleHandler = (): StepHandler<ScheduleState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: ScheduleState, current: ScheduleState) => {
  return !!candidate.result && candidate.result.scheduleArn === current.result?.scheduleArn;
};

const previewResource = (candidate: ScheduleState, current: ScheduleState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.scheduleName
  };
};

const replaceResource = async (candidate: ScheduleState, current: ScheduleState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(ScheduleServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: ScheduleState, context: StepContext): Promise<ScheduleResult> => {
  const { entryName, parameters } = candidate;

  return OperationLogger.logExecution(ScheduleServiceName, entryName, 'creation', async (logger) => {
    const roleArn = getRoleArn(ScheduleServiceName, 'schedule', context);
    const functionArn = getFunctionAliasArn(ScheduleServiceName, 'schedule', context);
    const groupName = tryGetGroupName(context);

    let scheduleArn;

    if (!parameters.dynamic) {
      const result = await createSchedule(logger, {
        ...parameters,
        groupName,
        functionArn,
        roleArn
      });

      scheduleArn = result.scheduleArn;
    }

    return {
      groupName,
      scheduleArn,
      functionArn,
      roleArn
    };
  });
};

const updateResource = (candidate: ScheduleState, current: ScheduleState, context: StepContext) => {
  const { entryName, result, parameters } = candidate;
  const { scheduleName } = parameters;

  return OperationLogger.logExecution(ScheduleServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(ScheduleServiceName, entryName);
    }

    const newRoleArn = getRoleArn(ScheduleServiceName, scheduleName, context);
    const newFunctionArn = getFunctionAliasArn(ScheduleServiceName, scheduleName, context);
    const newGroupName = tryGetGroupName(context);

    if (!parameters.dynamic) {
      const oldRoleArn = current.result?.roleArn ?? newRoleArn;
      const oldFunctionArn = current.result?.functionArn ?? newFunctionArn;
      const oldGroupName = current.result?.groupName ?? newGroupName;

      const newRequest = {
        ...parameters,
        groupName: newGroupName,
        functionArn: newFunctionArn,
        roleArn: newRoleArn
      };

      const oldRequest = {
        ...current.parameters,
        groupName: oldGroupName,
        functionArn: oldFunctionArn,
        roleArn: oldRoleArn
      };

      await checkGeneralUpdates(logger, scheduleName, newRequest, oldRequest);
    }

    return {
      ...result,
      groupName: newGroupName,
      functionArn: newFunctionArn,
      roleArn: newRoleArn
    };
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: ScheduleState) => {
  const { entryName, result, parameters } = current;
  const { scheduleName } = parameters;

  if (result && !parameters.dynamic) {
    return OperationLogger.logExecution(ScheduleServiceName, entryName, 'deletion', async (logger) => {
      await deleteSchedule(logger, scheduleName);
    });
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  scheduleName: string,
  candidate: ScheduleParameters,
  current: ScheduleParameters
) => {
  const hasChanges = !deepEqual(candidate, current, {
    exclude: {
      scheduleName: true
    }
  });

  if (hasChanges) {
    await updateSchedule(logger, scheduleName, candidate);
  }
};
