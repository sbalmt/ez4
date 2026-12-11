import type { EntryState, EntryStates } from '@ez4/state';
import type { BucketParameters, BucketState } from './types';

import { attachEntry } from '@ez4/state';

import { createBucketStateId } from './utils';
import { BucketServiceType } from './types';

export const createBucket = <E extends EntryState>(state: EntryStates<E>, parameters: BucketParameters) => {
  const bucketName = parameters.bucketName;

  return attachEntry<E | BucketState, BucketState>(state, {
    type: BucketServiceType,
    entryId: createBucketStateId(bucketName),
    entryName: bucketName,
    dependencies: [],
    parameters
  });
};
