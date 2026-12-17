import type { PrepareResourceEvent, ServiceEvent } from '@ez4/project/library';

import { linkEntryDependency } from '@ez4/state';
import { getDatabaseName } from '@ez4/pgclient/utils';
import { getTableRepository } from '@ez4/pgclient/library';
import { PaginationMode } from '@ez4/database';

import { createCluster } from '../cluster/service';
import { createInstance } from '../instance/service';
import { createMigration } from '../migration/service';
import { createIntegrity } from '../integrity/service';
import { getClusterName, getInstanceName, isAuroraService } from './utils';
import { InvalidReplicaCountError, UnsupportedPaginationModeError } from './errors';
import { prepareLinkedClient } from './client';

export const prepareLinkedServices = (event: ServiceEvent) => {
  const { service, options, context } = event;

  if (isAuroraService(service)) {
    return prepareLinkedClient(context, service, options);
  }

  return null;
};

export const prepareDatabaseServices = (event: PrepareResourceEvent) => {
  const { state, service, options, context } = event;

  if (!isAuroraService(service)) {
    return false;
  }

  const { engine, scalability } = service;

  const replicaCount = scalability?.replicas ?? 0;

  if (replicaCount > 15) {
    throw new InvalidReplicaCountError(replicaCount);
  }

  if (engine.paginationMode === PaginationMode.Cursor) {
    throw new UnsupportedPaginationModeError(engine.paginationMode);
  }

  const clusterState = createCluster(state, {
    clusterName: getClusterName(service, options),
    branchMode: !!options.branchName,
    tags: options.tags,
    enableInsights: true,
    enableHttp: true,
    scalability: scalability && {
      minCapacity: scalability.minCapacity,
      maxCapacity: scalability.maxCapacity
    }
  });

  const instanceName = getInstanceName(service, options);

  const instanceState = createInstance(state, clusterState, {
    branchMode: !!options.branchName,
    tags: options.tags,
    instanceName
  });

  if (!options.branchName) {
    for (let replica = 1; replica <= replicaCount; replica++) {
      const replicaState = createInstance(state, clusterState, {
        instanceName: `${instanceName}-${replica}`,
        tags: options.tags,
        branchMode: false
      });

      linkEntryDependency(state, replicaState.entryId, instanceState.entryId);
    }
  }

  const migrationState = createMigration(state, clusterState, instanceState, {
    repository: getTableRepository(service.tables),
    database: getDatabaseName(service, options)
  });

  const integrityState = createIntegrity(state, migrationState);
  const integrityName = getDatabaseName(service, options);

  context.setServiceState(integrityName, options, integrityState);
  context.setServiceState(service, options, clusterState);

  return true;
};
