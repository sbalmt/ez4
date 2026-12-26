import type { Arn, OperationLogLine } from '@ez4/aws-common';
import type { StepContext, StepHandler } from '@ez4/state';
import type { LinkedVariables } from '@ez4/project/library';
import type { FunctionState, FunctionResult, FunctionParameters } from './types';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';
import { getLogGroupName } from '@ez4/aws-logs';
import { getRoleArn } from '@ez4/aws-identity';

import {
  importFunction,
  createFunction,
  deleteFunction,
  updateConfiguration,
  updateSourceCode,
  publishFunction,
  unpublishFunctions,
  updateAlias,
  untagFunction,
  tagFunction
} from './client';

import { getBundlePackHash, getExtraFilesHash, getSourceCodeHash } from '../utils/hash';
import { protectVariables } from './helpers/variables';
import { FunctionServiceName } from './types';

type FunctionConfigurationWithVariables = FunctionParameters & {
  variables: LinkedVariables;
};

export const getFunctionHandler = (): StepHandler<FunctionState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: FunctionState, current: FunctionState) => {
  return !!candidate.result && candidate.result.functionArn === current.result?.functionArn;
};

const previewResource = async (candidate: FunctionState, current: FunctionState) => {
  const target = candidate.parameters;
  const source = current.parameters;

  const changes = deepCompare(
    {
      ...target,
      rollout: true,
      connections: candidate.connections,
      dependencies: candidate.dependencies,
      variables: protectVariables(await target.getFunctionVariables()),
      filesHash: target.files && (await getExtraFilesHash(target.functionName, target.files, target.workspacePath)),
      sourceHash: await getSourceCodeHash(target.functionName, target.getFunctionFiles(), target.workspacePath),
      valuesHash: await target.getFunctionHash()
    },
    {
      ...source,
      rollout: !current.partial,
      connections: current.connections,
      dependencies: current.dependencies,
      variables: current.result?.variables,
      sourceHash: current.result?.sourceHash,
      valuesHash: current.result?.valuesHash,
      filesHash: current.result?.filesHash
    },
    {
      exclude: {
        workspacePath: true,
        projectPrefix: true,
        projectBranch: true,
        projectName: true,
        release: true,
        files: true
      }
    }
  );

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.functionName
  };
};

const replaceResource = async (candidate: FunctionState, current: FunctionState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(FunctionServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: FunctionState, context: StepContext): Promise<FunctionResult> => {
  const { functionName, release, workspacePath, ...parameters } = candidate.parameters;

  return OperationLogger.logExecution(FunctionServiceName, candidate.entryName, 'creation', async (logger) => {
    const logGroup = getLogGroupName(FunctionServiceName, functionName, context);
    const roleArn = getRoleArn(FunctionServiceName, functionName, context);

    const [sourceHash, filesHash, sourceFiles, valuesHash, variables] = await Promise.all([
      getSourceCodeHash(functionName, parameters.getFunctionFiles(), workspacePath),
      parameters.files && getExtraFilesHash(functionName, parameters.files, workspacePath),
      parameters.getFunctionBundle(context),
      parameters.getFunctionHash(),
      parameters.getFunctionVariables()
    ]);

    const importedFunction = await importFunction(logger, functionName);
    const bundleHash = await getBundlePackHash(functionName, sourceFiles, workspacePath);

    if (importedFunction) {
      await updateSourceCode(logger, functionName, {
        architecture: parameters.architecture,
        files: parameters.files,
        workspacePath,
        sourceFiles
      });

      await updateConfiguration(logger, functionName, {
        ...parameters,
        logGroup,
        roleArn,
        variables: {
          ...variables,
          ...(release?.variableName && {
            [release.variableName]: release.version
          })
        }
      });

      await tagFunction(logger, importedFunction.functionArn, {
        ...parameters.tags,
        ...(release?.tagName && {
          [release.tagName]: release.version
        })
      });

      const functionVersion = await publishFunction(logger, functionName);

      await updateAlias(logger, functionName, functionVersion);

      return {
        variables: protectVariables(variables),
        functionArn: importedFunction.functionArn,
        functionVersion,
        sourceHash,
        valuesHash,
        bundleHash,
        filesHash,
        logGroup,
        roleArn
      };
    }

    const { functionArn, functionVersion } = await createFunction(logger, {
      ...parameters,
      functionName,
      sourceFiles,
      workspacePath,
      logGroup,
      roleArn,
      variables: {
        ...variables,
        ...(release?.variableName && {
          [release.variableName]: release.version
        })
      },
      tags: {
        ...parameters.tags,
        ...(release?.tagName && {
          [release.tagName]: release.version
        })
      }
    });

    await updateAlias(logger, functionName, functionVersion);

    return {
      variables: protectVariables(variables),
      functionVersion,
      functionArn,
      sourceHash,
      valuesHash,
      bundleHash,
      filesHash,
      logGroup,
      roleArn
    };
  });
};

const updateResource = (candidate: FunctionState, current: FunctionState, context: StepContext): Promise<FunctionResult> => {
  const { entryName, parameters, result } = candidate;
  const { functionName } = parameters;

  return OperationLogger.logExecution(FunctionServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(FunctionServiceName, entryName);
    }

    const newVariables = await parameters.getFunctionVariables();
    const oldVariables = current.result?.variables ?? newVariables;

    const newRoleArn = getRoleArn(FunctionServiceName, functionName, context);
    const oldRoleArn = current.result?.roleArn ?? newRoleArn;

    const newLogGroup = getLogGroupName(FunctionServiceName, functionName, context);
    const oldLogGroup = current.result?.logGroup ?? newLogGroup;

    const { hasSourceUpdated, ...newResult } = await checkSourceCodeUpdates(logger, functionName, parameters, current.result, context);

    const newConfig = { ...parameters, variables: newVariables, roleArn: newRoleArn, logGroup: newLogGroup };
    const oldConfig = { ...current.parameters, variables: oldVariables, roleArn: oldRoleArn, logGroup: oldLogGroup };

    const hasConfigurationUpdated = await checkConfigurationUpdates(logger, functionName, newConfig, oldConfig, hasSourceUpdated, context);

    const hasTagUpdates = await checkTagUpdates(logger, result.functionArn, parameters, current.parameters, hasSourceUpdated);

    const shouldPublish = hasSourceUpdated || hasConfigurationUpdated;
    const functionVersion = shouldPublish ? await publishFunction(logger, functionName) : result.functionVersion;

    if (!hasSourceUpdated && !hasConfigurationUpdated && !hasTagUpdates && !current.partial) {
      logger.markSkipped('No changes');
    }

    return {
      ...result,
      ...newResult,
      variables: protectVariables(newVariables),
      logGroup: newLogGroup,
      roleArn: newRoleArn,
      functionVersion
    };
  });
};

const rolloutResource = (candidate: FunctionState, current: FunctionState, context: StepContext): Promise<FunctionResult | undefined> => {
  const { functionName } = candidate.parameters;
  const { entryName, result } = candidate;

  return OperationLogger.logExecution(FunctionServiceName, entryName, 'rollout', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(FunctionServiceName, entryName);
    }

    if (result.functionVersion === current.result?.functionVersion && !current.partial && !context.force) {
      logger.markSkipped('Version unchanged');
      return undefined;
    }

    await updateAlias(logger, functionName, result.functionVersion);
    return result;
  });
};

const cleanupResource = (candidate: FunctionState): Promise<void> => {
  const { functionName } = candidate.parameters;
  const { entryName, result } = candidate;

  return OperationLogger.logExecution(FunctionServiceName, entryName, 'cleanup', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(FunctionServiceName, entryName);
    }

    await unpublishFunctions(logger, functionName, result.functionVersion);
  });
};

const deleteResource = async (current: FunctionState) => {
  const { entryName, result, parameters } = current;
  const { functionName } = parameters;

  if (result) {
    return OperationLogger.logExecution(FunctionServiceName, entryName, 'deletion', async (logger) => {
      await deleteFunction(logger, functionName);
    });
  }
};

const checkConfigurationUpdates = async (
  logger: OperationLogLine,
  functionName: string,
  candidate: FunctionConfigurationWithVariables,
  current: FunctionConfigurationWithVariables,
  hasSourceUpdated: boolean,
  context: StepContext
) => {
  const { variables, ...configuration } = candidate;

  const protectedCandidate = {
    variables: protectVariables(variables),
    ...configuration
  };

  const hasConfigurationChanges = !deepEqual(protectedCandidate, current, {
    exclude: {
      sourceFiles: true,
      functionName: true,
      workspacePath: true,
      projectPrefix: true,
      projectBranch: true,
      architecture: true,
      projectName: true,
      release: true,
      tags: true
    }
  });

  const candidateRelease = hasSourceUpdated ? candidate.release : current.release;
  const hasReleaseChange = hasSourceUpdated && candidateRelease?.variableName;

  if (!hasConfigurationChanges && !hasReleaseChange && !context.force) {
    return false;
  }

  await updateConfiguration(logger, functionName, {
    ...candidate,
    variables: {
      ...candidate.variables,
      ...(candidateRelease?.variableName && {
        [candidateRelease.variableName]: candidateRelease.version
      })
    }
  });

  return true;
};

const checkTagUpdates = async (
  logger: OperationLogLine,
  functionArn: Arn,
  candidate: FunctionParameters,
  current: FunctionParameters,
  hasSourceUpdated: boolean
) => {
  const hasReleaseChange = hasSourceUpdated && candidate.release?.version !== current.release?.version;
  const candidateRelease = hasReleaseChange ? candidate.release : undefined;

  const candidateTags = {
    ...candidate.tags,
    ...(candidateRelease?.tagName && {
      [candidateRelease.tagName]: candidateRelease.version
    })
  };

  return applyTagUpdates(
    candidateTags,
    current.tags,
    (tags) => tagFunction(logger, functionArn, tags),
    (tags) => untagFunction(logger, functionArn, tags)
  );
};

const checkSourceCodeUpdates = async (
  logger: OperationLogLine,
  functionName: string,
  candidate: FunctionParameters,
  current: FunctionResult | undefined,
  context: StepContext
) => {
  const [newSourceHash, newFilesHash, newValuesHash] = await Promise.all([
    getSourceCodeHash(functionName, candidate.getFunctionFiles(), candidate.workspacePath),
    candidate.files && getExtraFilesHash(functionName, candidate.files, candidate.workspacePath),
    candidate.getFunctionHash()
  ]);

  const oldSourceHash = current?.sourceHash;
  const oldValuesHash = current?.valuesHash;
  const oldFilesHash = current?.filesHash;

  if (newSourceHash !== oldSourceHash || newValuesHash !== oldValuesHash || newFilesHash !== oldFilesHash || context.force) {
    const newSourceFile = await candidate.getFunctionBundle(context);

    const newBundleHash = await getBundlePackHash(functionName, newSourceFile, candidate.workspacePath);
    const oldBundleHash = current?.bundleHash;

    if (newBundleHash === oldBundleHash && newFilesHash === oldFilesHash && newValuesHash === oldValuesHash) {
      logger.update(`Skipping source code update`);

      return {
        hasSourceUpdated: false,
        sourceHash: newSourceHash
      };
    }

    await updateSourceCode(logger, functionName, {
      workspacePath: candidate.workspacePath,
      architecture: candidate.architecture,
      sourceFiles: newSourceFile,
      files: candidate.files
    });

    return {
      hasSourceUpdated: true,
      valuesHash: newValuesHash,
      sourceHash: newSourceHash,
      bundleHash: newBundleHash,
      filesHash: newFilesHash
    };
  }

  return {
    hasSourceUpdated: false
  };
};
