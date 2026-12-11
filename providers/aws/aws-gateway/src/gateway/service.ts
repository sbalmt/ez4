import type { EntryState, EntryStates } from '@ez4/state';
import type { GatewayParameters, GatewayState } from './types';

import { toKebabCase, hashData } from '@ez4/utils';
import { attachEntry } from '@ez4/state';

import { GatewayServiceType } from './types';
import { isGatewayState } from './utils';

export const createGateway = <E extends EntryState>(state: EntryStates<E>, parameters: GatewayParameters) => {
  const gatewayId = toKebabCase(parameters.gatewayId);
  const entryId = hashData(GatewayServiceType, gatewayId);

  return attachEntry<E | GatewayState, GatewayState>(state, {
    type: GatewayServiceType,
    entryId,
    entryName: gatewayId,
    dependencies: [],
    parameters: {
      ...parameters,
      gatewayId
    }
  });
};

export const getGateway = <E extends EntryState>(state: EntryStates<E>, queueName: string) => {
  const queueId = hashData(toKebabCase(queueName));
  const queueState = state[queueId];

  if (queueState && isGatewayState(queueState)) {
    return queueState;
  }

  return null;
};
