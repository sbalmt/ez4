import type { WorkerError } from '@ez4/emulator';

import { MalformedEventError } from '@ez4/scheduler/utils';

import { EventNotFoundError, EventTooOldError } from '../errors/scheduler';

export const reconstructSchedulerError = (error: WorkerError) => {
  const data = {
    ...error.data,
    stack: error.stack
  };

  switch (error.name) {
    case MalformedEventError.name: {
      return Object.assign(new MalformedEventError([]), data);
    }

    case EventTooOldError.name: {
      return Object.assign(new EventTooOldError(''), data, { message: error.message });
    }

    case EventNotFoundError.name: {
      return Object.assign(new EventNotFoundError('', ''), data, { message: error.message });
    }

    default: {
      return undefined;
    }
  }
};
