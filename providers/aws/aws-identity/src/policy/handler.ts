import type { Arn, OperationLogLine } from '@ez4/aws-common';
import type { StepHandler } from '@ez4/state';
import type { PolicyState, PolicyResult, PolicyParameters } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { createPolicyVersion, createPolicy, deletePolicy, cleanupPolicyVersions, tagPolicy, untagPolicy, importPolicy } from './client';
import { PolicyServiceName } from './types';

export const getPolicyHandler = (): StepHandler<PolicyState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: PolicyState, current: PolicyState) => {
  return !!candidate.result && candidate.result.policyArn === current.result?.policyArn;
};

const previewResource = (candidate: PolicyState, current: PolicyState) => {
  const target = {
    ...candidate.parameters,
    dependencies: candidate.dependencies,
    rollout: true
  };

  const source = {
    ...current.parameters,
    dependencies: current.dependencies,
    rollout: !current.partial
  };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.policyName
  };
};

const replaceResource = async (candidate: PolicyState, current: PolicyState) => {
  if (current.result) {
    throw new ReplaceResourceError(PolicyServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate);
};

const createResource = (candidate: PolicyState): Promise<PolicyResult> => {
  const { entryName, parameters } = candidate;

  return OperationLogger.logExecution(PolicyServiceName, entryName, 'creation', async (logger) => {
    const importedPolicy = await importPolicy(logger, parameters.policyName);

    if (!importedPolicy) {
      return createPolicy(logger, parameters);
    }

    return importedPolicy;
  });
};

const updateResource = (candidate: PolicyState, current: PolicyState) => {
  const { entryName, result } = candidate;

  return OperationLogger.logExecution(PolicyServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(PolicyServiceName, entryName);
    }

    await checkTagUpdates(logger, result.policyArn, candidate.parameters, current.parameters);

    return {
      policyArn: result.policyArn
    };
  });
};

const rolloutResource = (candidate: PolicyState, current: PolicyState) => {
  const { entryName, parameters, result } = candidate;

  return OperationLogger.logExecution(PolicyServiceName, entryName, 'rollout', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(PolicyServiceName, entryName);
    }

    if (current.partial || hasDocumentUpdates(parameters, current.parameters)) {
      await cleanupPolicyVersions(logger, result.policyArn);

      await createPolicyVersion(logger, result.policyArn, parameters.policyDocument);
    }

    return result;
  });
};

const cleanupResource = (candidate: PolicyState) => {
  const { entryName, result } = candidate;

  return OperationLogger.logExecution(PolicyServiceName, entryName, 'cleanup', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(PolicyServiceName, entryName);
    }

    await cleanupPolicyVersions(logger, result.policyArn);
  });
};

const deleteResource = async (current: PolicyState) => {
  const { entryName, result } = current;

  if (result) {
    return OperationLogger.logExecution(PolicyServiceName, entryName, 'deletion', async (logger) => {
      await cleanupPolicyVersions(logger, result.policyArn);
      await deletePolicy(logger, result.policyArn);
    });
  }
};

const hasDocumentUpdates = (candidate: PolicyParameters, current: PolicyParameters) => {
  return !deepEqual(candidate, current, {
    exclude: {
      policyName: true,
      tags: true
    }
  });
};

const checkTagUpdates = async (logger: OperationLogLine, policyArn: Arn, candidate: PolicyParameters, current: PolicyParameters) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagPolicy(logger, policyArn, tags),
    (tags) => untagPolicy(logger, policyArn, tags)
  );
};
