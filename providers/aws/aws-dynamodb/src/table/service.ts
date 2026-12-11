import type { EntryState, EntryStates } from '@ez4/state';
import type { TableParameters, TableState } from './types';

import { toKebabCase, hashData } from '@ez4/utils';
import { attachEntry } from '@ez4/state';

import { TableServiceType } from './types';

export const createTable = <E extends EntryState>(state: EntryStates<E>, parameters: TableParameters) => {
  const tableName = toKebabCase(parameters.tableName);
  const tableId = hashData(TableServiceType, tableName);

  return attachEntry<E | TableState, TableState>(state, {
    type: TableServiceType,
    entryId: tableId,
    entryName: tableName,
    dependencies: [],
    parameters: {
      ...parameters,
      tableName
    }
  });
};
