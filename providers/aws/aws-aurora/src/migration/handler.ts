import type { StepContext, StepHandler } from '@ez4/state';
import type { MigrationState, MigrationResult } from './types';

import { CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { getCreateQueries, getUpdateStepQueries } from '@ez4/pgmigration';
import { getTableRepositoryChanges } from '@ez4/pgmigration/library';
import { deepCompare } from '@ez4/utils';

import { getClusterResult } from '../cluster/utils';
import { createDatabase, deleteDatabase, modifyDatabase } from './client';
import { MigrationServiceName } from './types';

export const getMigrationHandler = (): StepHandler<MigrationState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: MigrationState, current: MigrationState) => {
  return !!candidate.result && candidate.result.clusterArn === current.result?.clusterArn;
};

const previewResource = (candidate: MigrationState, current: MigrationState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const sourceRepository = (current.partial ? current.result?.oldRepository : undefined) ?? source.repository;
  const targetRepository = target.repository;

  const databaseChanges = getTableRepositoryChanges(targetRepository, sourceRepository);

  const resourceChanges = deepCompare(
    {
      ...target,
      rollout: true
    },
    {
      ...source,
      rollout: !current.partial
    },
    {
      exclude: {
        repository: true
      }
    }
  );

  return {
    ...resourceChanges,
    counts: resourceChanges.counts + (databaseChanges.counts && 1),
    name: candidate.entryName,
    nested: {
      ...resourceChanges.nested,
      repository: databaseChanges
    }
  };
};

const replaceResource = async (candidate: MigrationState, current: MigrationState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(MigrationServiceName, candidate.entryName, current.entryName);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: MigrationState, context: StepContext): Promise<MigrationResult> => {
  const { database, repository } = candidate.parameters;

  return OperationLogger.logExecution(MigrationServiceName, candidate.entryName, 'creation', async (logger) => {
    const { clusterArn, secretArn } = getClusterResult(MigrationServiceName, 'migration', context);

    const queries = getCreateQueries(repository);

    await createDatabase(logger, {
      database,
      clusterArn,
      secretArn
    });

    await modifyDatabase(logger, {
      database,
      clusterArn,
      secretArn,
      queries
    });

    return {
      clusterArn,
      secretArn
    };
  });
};

const updateResource = async (candidate: MigrationState, current: MigrationState) => {
  const { entryName, result, parameters } = candidate;
  const { database, repository: targetRepository } = parameters;

  return OperationLogger.logExecution(MigrationServiceName, entryName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(MigrationServiceName, entryName);
    }

    const sourceRepository = (current.partial ? current.result?.oldRepository : undefined) ?? current.parameters.repository;
    const databaseChanges = getTableRepositoryChanges(targetRepository, sourceRepository);

    const connectionData = {
      clusterArn: result.clusterArn,
      secretArn: result.secretArn
    };

    const newResult: MigrationResult = {
      ...connectionData
    };

    if (!databaseChanges.counts) {
      logger.markSkipped('No schema changes');
    } else {
      newResult.oldRepository = sourceRepository;

      const steps = getUpdateStepQueries(targetRepository, sourceRepository);

      await modifyDatabase(logger, {
        ...connectionData,
        queries: steps.prepare,
        database
      });
    }

    return newResult;
  });
};

const rolloutResource = (candidate: MigrationState): Promise<MigrationResult | undefined> => {
  const { database, repository } = candidate.parameters;
  const { entryName, result } = candidate;

  const oldRepository = result?.oldRepository;

  return OperationLogger.logExecution(MigrationServiceName, entryName, 'rollout', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(MigrationServiceName, entryName);
    }

    if (!oldRepository) {
      logger.markSkipped('No pending rollout');
      return undefined;
    }

    const steps = getUpdateStepQueries(repository, oldRepository);

    await modifyDatabase(logger, {
      clusterArn: result.clusterArn,
      secretArn: result.secretArn,
      queries: steps.rollout,
      database
    });

    return result;
  });
};

const cleanupResource = (candidate: MigrationState): Promise<MigrationResult | undefined> => {
  const { database, repository } = candidate.parameters;
  const { entryName, result } = candidate;

  return OperationLogger.logExecution(MigrationServiceName, entryName, 'cleanup', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(MigrationServiceName, entryName);
    }

    const oldRepository = result.oldRepository;

    if (!oldRepository) {
      logger.markSkipped('No pending cleanup');
      return undefined;
    }

    const steps = getUpdateStepQueries(repository, oldRepository);

    await modifyDatabase(logger, {
      clusterArn: result.clusterArn,
      secretArn: result.secretArn,
      queries: steps.cleanup,
      database
    });

    return {
      ...result,
      oldRepository: undefined
    };
  });
};

const deleteResource = async (current: MigrationState, context: StepContext) => {
  const { entryName, result, parameters } = current;
  const { database, allowDeletion } = parameters;

  if (result) {
    return OperationLogger.logExecution(MigrationServiceName, entryName, 'deletion', async (logger) => {
      if (!allowDeletion && !context.force) {
        context.addWarning(`Deletion of database '${database}' is denied`);
        return;
      }

      const { clusterArn, secretArn } = result;

      await deleteDatabase(logger, {
        clusterArn,
        secretArn,
        database
      });
    });
  }
};
