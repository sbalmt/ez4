import type { EntryState, EntryStates, StepContext } from '@ez4/state';
import type { FunctionState } from '@ez4/aws-function';
import type { QueueState } from '../queue/types';
import type { MappingParameters } from './types';

import { createMapping as createFunctionMapping, MappingServiceName } from '@ez4/aws-function';

import { QueueServiceType } from '../queue/types';
import { getQueueArn } from '../queue/utils';

export const createMapping = <E extends EntryState>(
  state: EntryStates<E>,
  queueState: QueueState,
  functionState: FunctionState,
  parameters: MappingParameters
) => {
  return createFunctionMapping(state, queueState, functionState, {
    ...parameters,
    getSourceArn: (context: StepContext) => {
      return getQueueArn(MappingServiceName, 'queue', context);
    },
    canDeleteSource: (context: StepContext) => {
      const [queue] = context.getDependencies<QueueState>(QueueServiceType);

      return !queue || context.canDelete(queue);
    }
  });
};
