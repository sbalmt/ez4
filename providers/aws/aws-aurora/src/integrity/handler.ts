import type { StepContext, StepHandler } from '@ez4/state';
import type { IntegrityState, IntegrityResult } from './types';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { getCreateQueries, getUpdateStepQueries } from '@ez4/pgmigration';
import { deepCompare, hashObject } from '@ez4/utils';

import { getMigrationResult } from '../migration/utils';
import { IntegrityServiceName } from './types';
import { validateChanges } from './client';

export const getIntegrityHandler = (): StepHandler<IntegrityState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: IntegrityState, current: IntegrityState) => {
  return !!candidate.result && candidate.parameters.getDatabase() === current.result?.database;
};

const previewResource = (candidate: IntegrityState, current: IntegrityState) => {
  const target = candidate.parameters;
  const source = current.parameters;

  const changes = deepCompare(
    {
      ...target,
      rollout: true,
      dependencies: candidate.dependencies,
      integrityHash: hashObject(target.getRepository())
    },
    {
      ...source,
      rollout: !current.partial,
      dependencies: current.dependencies,
      integrityHash: current.result?.integrityHash
    }
  );

  return {
    ...changes,
    name: candidate.entryName
  };
};

const replaceResource = async (candidate: IntegrityState, current: IntegrityState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(IntegrityServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: IntegrityState, context: StepContext): Promise<IntegrityResult> => {
  const { entryName, parameters } = candidate;

  const database = parameters.getDatabase();

  return OperationLogger.logExecution(IntegrityServiceName, entryName, 'creation', async (logger) => {
    const { clusterArn, secretArn } = getMigrationResult(IntegrityServiceName, 'integrity', context);

    const repository = parameters.getRepository();
    const queries = getCreateQueries(repository);

    await validateChanges(logger, {
      queries: queries.validations,
      clusterArn,
      secretArn,
      database
    });

    return {
      integrityHash: hashObject(repository),
      database
    };
  });
};

const updateResource = (candidate: IntegrityState, current: IntegrityState, context: StepContext): Promise<IntegrityResult> => {
  const { entryName, result, parameters } = candidate;

  return OperationLogger.logExecution(IntegrityServiceName, entryName, 'updates', (logger) => {
    if (!result) {
      throw new CorruptedResourceError(IntegrityServiceName, entryName);
    }

    const repository = parameters.getRepository();

    const oldIntegrityHash = current.result?.integrityHash;
    const newIntegrityHash = hashObject(repository);

    const forceApply = current.partial || context.force;

    if (newIntegrityHash === oldIntegrityHash && !forceApply) {
      logger.markSkipped('Integrity unchanged');
      return result;
    }

    const { oldRepository } = getMigrationResult(IntegrityServiceName, 'integrity', context);

    return {
      ...result,
      integrityHash: newIntegrityHash,
      oldRepository
    };
  });
};

const rolloutResource = (
  candidate: IntegrityState,
  current: IntegrityState,
  context: StepContext
): Promise<IntegrityResult | undefined> => {
  const { entryName, parameters, result } = candidate;

  const database = parameters.getDatabase();

  return OperationLogger.logExecution(IntegrityServiceName, entryName, 'rollout', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(IntegrityServiceName, entryName);
    }

    if (result.integrityHash === current.result?.integrityHash && !current.partial && !context.force) {
      logger.markSkipped('Integrity unchanged');
      return undefined;
    }

    const { clusterArn, secretArn } = getMigrationResult(IntegrityServiceName, 'integrity', context);

    const newRepository = parameters.getRepository();
    const oldRepository = result.oldRepository ?? {};

    const steps = getUpdateStepQueries(newRepository, oldRepository);

    await validateChanges(logger, {
      queries: [...steps.prepare.validations, ...steps.rollout.validations],
      clusterArn,
      secretArn,
      database
    });

    return result;
  });
};

const cleanupResource = (candidate: IntegrityState, _current: IntegrityState, context: StepContext): Promise<IntegrityResult> => {
  const { entryName, parameters, result } = candidate;

  const database = parameters.getDatabase();

  return OperationLogger.logExecution(IntegrityServiceName, entryName, 'cleanup', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(IntegrityServiceName, entryName);
    }

    const { clusterArn, secretArn } = getMigrationResult(IntegrityServiceName, 'integrity', context);

    const repository = parameters.getRepository();
    const steps = getUpdateStepQueries(repository, result.oldRepository ?? {});

    await validateChanges(logger, {
      queries: steps.cleanup.validations,
      clusterArn,
      secretArn,
      database
    });

    return {
      ...result,
      oldRepository: undefined
    };
  });
};

const deleteResource = async () => {
  // There's no integrity check when deleting the database.
};
