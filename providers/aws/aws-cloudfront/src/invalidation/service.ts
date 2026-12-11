import type { EntryState, EntryStates } from '@ez4/state';
import type { InvalidationParameters, InvalidationState } from './types';
import type { DistributionState } from '../distribution/types';

import { attachEntry } from '@ez4/state';
import { hashData } from '@ez4/utils';

import { InvalidationServiceType } from './types';

export const createInvalidation = <E extends EntryState>(
  state: EntryStates<E>,
  distributionState: DistributionState,
  parameters: InvalidationParameters
) => {
  const accessId = hashData(InvalidationServiceType, distributionState.entryId);

  return attachEntry<E | InvalidationState, InvalidationState>(state, {
    type: InvalidationServiceType,
    entryId: accessId,
    entryName: distributionState.entryName,
    dependencies: [distributionState.entryId],
    parameters
  });
};
