import type { Queue } from '@ez4/queue';

export const handle = (request: Queue.Incoming<{ message: string }>) => {
  if (request.message.message !== 'hello' || request.attempt !== 1) {
    throw new Error('Unexpected queue event.');
  }
};
