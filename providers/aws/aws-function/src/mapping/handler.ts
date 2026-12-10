import type { StepContext, StepHandler } from '@ez4/state';
import type { OperationLogLine } from '@ez4/aws-common';
import type { MappingParameters, MappingResult, MappingState } from './types';
import type { UpdateRequest } from './client';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { getFunctionAliasName, getFunctionName } from '../function/utils';
import { importMapping, createMapping, deleteMapping, updateMapping } from './client';
import { MappingServiceName } from './types';

type MappingUpdateParameters = MappingParameters & UpdateRequest;

export const getMappingHandler = (): StepHandler<MappingState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: MappingState, current: MappingState) => {
  return !!candidate.result && candidate.result.eventId === current.result?.eventId;
};

const previewResource = (candidate: MappingState, current: MappingState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source, {
    exclude: {
      getSourceArn: true,
      canDeleteSource: true
    }
  });

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.fromService
  };
};

const replaceResource = async (candidate: MappingState, current: MappingState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(MappingServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: MappingState, context: StepContext): Promise<MappingResult> => {
  const functionName = getFunctionAliasName(MappingServiceName, 'mapping', context);
  const displayName = getFunctionName(MappingServiceName, 'mapping', context);

  return OperationLogger.logExecution(MappingServiceName, displayName, 'creation', async (logger) => {
    const { parameters } = candidate;

    const sourceArn = await parameters.getSourceArn(context);

    const response =
      (await importMapping(logger, functionName, sourceArn)) ??
      (await createMapping(logger, {
        ...candidate.parameters,
        functionName,
        sourceArn
      }));

    return {
      eventId: response.eventId,
      functionName,
      sourceArn
    };
  });
};

const updateResource = (candidate: MappingState, current: MappingState, context: StepContext): Promise<MappingResult> => {
  const displayName = getFunctionName(MappingServiceName, 'mapping', context);

  return OperationLogger.logExecution(MappingServiceName, displayName, 'updates', async (logger) => {
    const { result } = candidate;

    if (!result) {
      throw new CorruptedResourceError(MappingServiceName, 'mapping');
    }

    const newFunctionName = getFunctionAliasName(MappingServiceName, 'mapping', context);
    const oldFunctionName = current.result?.functionName ?? result.functionName;

    const sourceArn = result.sourceArn;

    const newRequest = {
      ...candidate.parameters,
      functionName: newFunctionName,
      sourceArn
    };

    const oldRequest = {
      ...current.parameters,
      functionName: oldFunctionName,
      sourceArn
    };

    const hasUpdates = await checkGeneralUpdates(logger, result.eventId, newRequest, oldRequest);

    if (!hasUpdates) {
      logger.markSkipped('No changes');
    }

    return {
      ...result,
      functionName: newFunctionName
    };
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deleteResource = async (current: MappingState, context: StepContext) => {
  const result = current.result;

  if (result) {
    const displayName = getFunctionName(MappingServiceName, 'mapping', context);

    return OperationLogger.logExecution(MappingServiceName, displayName, 'deletion', async (logger) => {
      const { functionName } = result;

      if (!context.force && current.parameters.canDeleteSource && !(await current.parameters.canDeleteSource(context))) {
        context.addWarning(`Event mapping '${functionName}' is waiting for its source to become deletable; deletion may occur next time`);
        return;
      }

      await deleteMapping(logger, result.eventId);
    });
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  eventId: string,
  candidate: MappingUpdateParameters,
  current: MappingUpdateParameters
) => {
  const hasChanges = !deepEqual(candidate, current, {
    exclude: {
      getSourceArn: true,
      canDeleteSource: true,
      fromService: true
    }
  });

  if (hasChanges) {
    await updateMapping(logger, eventId, candidate);
  }

  return hasChanges;
};
