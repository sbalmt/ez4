import type { StepContext, StepHandler } from '@ez4/state';
import type { LogPolicyResult, LogPolicyState } from './types';

import { OperationLogger, ReplaceResourceError } from '@ez4/aws-common';

import { getLogGroupArn } from '../group/utils';
import { attachPolicy, detachPolicy } from './client';
import { LogPolicyServiceName } from './types';

export const getLogPolicyHandler = (): StepHandler<LogPolicyState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: LogPolicyState, current: LogPolicyState) => {
  return !!candidate.result && candidate.result.groupArn === current.result?.groupArn;
};

const previewResource = (_candidate: LogPolicyState, _current: LogPolicyState) => {
  // Policy is generated dynamically, no changes to compare.
  return undefined;
};

const replaceResource = async (candidate: LogPolicyState, current: LogPolicyState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(LogPolicyServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: LogPolicyState, context: StepContext): Promise<LogPolicyResult> => {
  const { parameters } = candidate;

  return OperationLogger.logExecution(LogPolicyServiceName, parameters.fromService, 'creation', async (logger) => {
    const groupArn = getLogGroupArn(LogPolicyServiceName, 'policy', context);
    const permissions = await parameters.policyGetter(context);

    const { revisionId } = await attachPolicy(logger, groupArn, permissions);

    return {
      revisionId,
      groupArn
    };
  });
};

const updateResource = async () => {};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: LogPolicyState) => {
  const { result, parameters } = current;
  const { fromService } = parameters;

  if (result) {
    return OperationLogger.logExecution(LogPolicyServiceName, fromService, 'deletion', async (logger) => {
      await detachPolicy(logger, result.groupArn, result.revisionId);
    });
  }
};
