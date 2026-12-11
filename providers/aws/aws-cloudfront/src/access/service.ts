import type { EntryState, EntryStates } from '@ez4/state';
import type { AccessParameters, AccessState } from './types';

import { hashData, toKebabCase } from '@ez4/utils';
import { attachEntry } from '@ez4/state';

import { AccessServiceType } from './types';

export const createOriginAccess = <E extends EntryState>(state: EntryStates<E>, parameters: AccessParameters) => {
  const accessName = toKebabCase(parameters.accessName);
  const accessId = hashData(AccessServiceType, accessName);

  return attachEntry<E | AccessState, AccessState>(state, {
    type: AccessServiceType,
    entryId: accessId,
    entryName: accessName,
    dependencies: [],
    parameters: {
      ...parameters,
      accessName
    }
  });
};
