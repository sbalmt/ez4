import type { Database } from '@ez4/database';

export const handle = (request: Database.Incoming<{ id: string; name: string }>) => {
  if (!('record' in request) || request.record.name !== 'item') {
    throw new Error('Unexpected stream event.');
  }
};
