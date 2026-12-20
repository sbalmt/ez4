import type { EntryState, EntryStates } from '@ez4/state';
import type { ParameterParameters, ParameterState } from './types';

import { attachEntry } from '@ez4/state';

import { ParameterServiceType } from './types';
import { getParameterEntryId } from './utils';

export const createParameter = <E extends EntryState>(state: EntryStates<E>, parameters: ParameterParameters) => {
  const { name } = parameters;

  return attachEntry<E | ParameterState, ParameterState>(state, {
    type: ParameterServiceType,
    entryId: getParameterEntryId(name),
    entryName: name,
    dependencies: [],
    parameters
  });
};
