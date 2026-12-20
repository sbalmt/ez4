import type { DeployOptions, EventContext } from '@ez4/project/library';
import type { EntryState } from '@ez4/state';
import type { ParameterState } from './types';

import { hashData } from '@ez4/utils';

import { ParameterNotFoundError } from './errors';
import { ParameterServiceType } from './types';

export const getParameterEntryId = (name: string) => {
  return hashData(ParameterServiceType, name);
};

export const isParameterState = (resource: EntryState): resource is ParameterState => {
  return resource.type === ParameterServiceType;
};

export const getParameterState = (context: EventContext, name: string, options: DeployOptions) => {
  const resource = context.getServiceState(getParameterEntryId(name), options);

  if (!isParameterState(resource)) {
    throw new ParameterNotFoundError(name);
  }

  return resource;
};
