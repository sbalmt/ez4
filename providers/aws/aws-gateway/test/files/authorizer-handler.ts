import type { Http } from '@ez4/gateway';

type Request = {
  headers: {
    authorization: string;
  };
};

export const authorize = (request: Http.Incoming<Request>): Http.AuthResponse => {
  if (request.headers.authorization !== 'token') {
    throw new Error('Unexpected authorization.');
  }

  return {
    identity: {
      user: 'user-1'
    }
  };
};
