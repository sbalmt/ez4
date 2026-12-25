import type { WorkerError } from '@ez4/emulator';

import { MalformedEventError, MissingEventGroupError } from '@ez4/topic/utils';

export const reconstructTopicError = (error: WorkerError) => {
  const data = {
    ...error.data,
    stack: error.stack
  };

  switch (error.name) {
    case MalformedEventError.name: {
      return Object.assign(new MalformedEventError([]), data);
    }

    case MissingEventGroupError.name: {
      return Object.assign(new MissingEventGroupError(''), data);
    }

    default: {
      return undefined;
    }
  }
};
