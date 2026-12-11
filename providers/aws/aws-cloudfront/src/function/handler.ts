import type { StepContext, StepHandler } from '@ez4/state';
import type { FunctionState, FunctionResult } from './types';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare } from '@ez4/utils';

import { createFunction, deleteFunction, importFunction, updateFunction } from './client';
import { FunctionServiceName } from './types';
import { readFile } from 'node:fs/promises';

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

const previewResource = (candidate: FunctionState, current: FunctionState) => {
  const target = candidate.parameters;
  const source = current.parameters;

  const changes = deepCompare(
    {
      ...target,
      valuesHash: target.getFunctionHash()
    },
    {
      ...source,
      valuesHash: current.result?.valuesHash
    },
    {
      exclude: {
        workspacePath: true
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

const replaceResource = (candidate: FunctionState, current: FunctionState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(FunctionServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: FunctionState, context: StepContext): Promise<FunctionResult> => {
  const { functionName, ...parameters } = candidate.parameters;

  return OperationLogger.logExecution(FunctionServiceName, candidate.entryName, 'creation', async (logger) => {
    const importedFunction = await importFunction(logger, functionName);

    const [sourceFile, valuesHash] = await Promise.all([parameters.getFunctionBundle(context), parameters.getFunctionHash()]);

    const functionCode = await readFile(sourceFile);

    if (importedFunction) {
      await updateFunction(logger, functionName, {
        ...parameters,
        functionCode
      });

      return {
        functionArn: importedFunction.functionArn,
        valuesHash
      };
    }

    const { functionArn } = await createFunction(logger, {
      ...parameters,
      functionName,
      functionCode
    });

    return {
      functionArn,
      valuesHash
    };
  });
};

const updateResource = (candidate: FunctionState, _current: FunctionState, context: StepContext): Promise<FunctionResult> => {
  const { entryName, parameters, result } = candidate;
  const { functionName } = parameters;

  return OperationLogger.logExecution(FunctionServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(FunctionServiceName, entryName);
    }

    const [sourceFile, valuesHash] = await Promise.all([parameters.getFunctionBundle(context), parameters.getFunctionHash()]);

    const functionCode = await readFile(sourceFile);

    await updateFunction(logger, functionName, {
      ...parameters,
      functionCode
    });

    return {
      ...result,
      valuesHash
    };
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: FunctionState) => {
  const { entryName, result, parameters } = current;

  if (result) {
    const { functionName } = parameters;

    return OperationLogger.logExecution(FunctionServiceName, entryName, 'deletion', async (logger) => {
      await deleteFunction(logger, functionName);
    });
  }
};
