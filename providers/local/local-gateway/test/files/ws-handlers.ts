import type { AnyObject } from '@ez4/utils';

import { HttpNotFoundError } from '@ez4/gateway';

/**
 * Handler to test the WS connection.
 */
export const connection = () => {};

/**
 * Handler to test the WS message and client.
 */
export const message = async ({ connectionId, body }: AnyObject, { ws }: AnyObject) => {
  await ws.sendMessage(connectionId, {
    echo: body.text
  });

  return {
    body: {
      text: body.text
    }
  };
};

export const notFound = () => {
  throw new HttpNotFoundError('Resource not found.', { resource: 'test' });
};

export const unexpectedError = () => {
  throw new Error('Unexpected failure.');
};
