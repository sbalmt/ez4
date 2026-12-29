import type { Topic } from '@ez4/topic';

export const handle = (request: Topic.Incoming<{ message: string }>) => {
  if (request.event.message !== 'hello') {
    throw new Error('Unexpected topic event.');
  }
};
