import type { EntryState, EntryStates } from '@ez4/state';
import type { QueueParameters, QueueState } from './types';

import { attachEntry } from '@ez4/state';
import { toKebabCase } from '@ez4/utils';

import { createQueueStateId } from './utils';
import { QueueServiceType } from './types';

export const createQueue = <E extends EntryState>(
  state: EntryStates<E>,
  deadLetterQueueState: QueueState | undefined,
  parameters: QueueParameters
) => {
  const localName = toKebabCase(parameters.queueName);
  const queueName = parameters.fifoMode ? `${localName}.fifo` : localName;

  const queueId = createQueueStateId(queueName, false);

  const dependencies = [];

  if (deadLetterQueueState) {
    dependencies.push(deadLetterQueueState.entryId);
  }

  return attachEntry<E | QueueState, QueueState>(state, {
    type: QueueServiceType,
    entryId: queueId,
    entryName: queueName,
    dependencies,
    parameters: {
      ...parameters,
      queueName
    }
  });
};
