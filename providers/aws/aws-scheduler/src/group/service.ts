import type { EntryState, EntryStates } from '@ez4/state';
import type { GroupParameters, GroupState } from './types';

import { toKebabCase, hashData } from '@ez4/utils';
import { attachEntry } from '@ez4/state';

import { GroupServiceType } from './types';

export const createGroup = <E extends EntryState>(state: EntryStates<E>, parameters: GroupParameters) => {
  const groupName = toKebabCase(parameters.groupName);
  const groupId = hashData(GroupServiceType, groupName);

  return attachEntry<E | GroupState, GroupState>(state, {
    type: GroupServiceType,
    entryId: groupId,
    entryName: groupName,
    dependencies: [],
    parameters: {
      ...parameters,
      groupName
    }
  });
};
