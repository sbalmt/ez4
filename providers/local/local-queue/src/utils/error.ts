import type { WorkerError } from '@ez4/emulator';

import { MalformedMessageError, MissingMessageGroupError } from '@ez4/queue/utils';

export const reconstructQueueError = (error: WorkerError) => {
  const data = {
    ...error.data,
    stack: error.stack
  };

  switch (error.name) {
    case MalformedMessageError.name: {
      return Object.assign(new MalformedMessageError([]), data);
    }

    case MissingMessageGroupError.name: {
      return Object.assign(new MissingMessageGroupError(''), data);
    }

    default: {
      return undefined;
    }
  }
};
