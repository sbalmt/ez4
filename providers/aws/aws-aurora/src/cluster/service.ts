import type { EntryState, EntryStates } from '@ez4/state';
import type { ClusterParameters, ClusterState } from './types';

import { toKebabCase, hashData } from '@ez4/utils';
import { attachEntry } from '@ez4/state';

import { ClusterServiceType } from './types';

export const createCluster = <E extends EntryState>(state: EntryStates<E>, parameters: ClusterParameters) => {
  const clusterName = toKebabCase(parameters.clusterName);
  const clusterId = hashData(ClusterServiceType, clusterName);

  return attachEntry<E | ClusterState, ClusterState>(state, {
    type: ClusterServiceType,
    entryId: clusterId,
    entryName: clusterName,
    dependencies: [],
    parameters: {
      ...parameters,
      clusterName
    }
  });
};
