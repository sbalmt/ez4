import type { Cron } from '@ez4/scheduler';

export const handle = (request: Cron.Incoming<{ value: number }>) => {
  if (request.event?.value !== 42) {
    throw new Error('Unexpected scheduler event.');
  }
};
