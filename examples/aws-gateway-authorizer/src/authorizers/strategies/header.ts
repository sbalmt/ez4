import type { Service } from '@ez4/common';
import type { Http } from '@ez4/gateway';
import type { AuthorizerResponse } from '../../types';
import type { AuthProvider } from '../provider';

import { HttpForbiddenError } from '@ez4/gateway';

/**
 * Header authorizer example.
 */
declare class HeaderAuthorizer implements Http.AuthRequest {
  headers: {
    authorization: string;
  };
}

/**
 * Check the `authorization` header and authorize or not the request.
 */
export function headerAuthorizer(
  request: Http.AuthIncoming<HeaderAuthorizer>,
  { variables }: Service.Context<AuthProvider>
): AuthorizerResponse {
  const { headers } = request;

  if (headers.authorization !== `Bearer ${variables.API_KEY}`) {
    throw new HttpForbiddenError();
  }

  return {
    permissions: ['routes:private'],
    identity: {
      userId: 'abc123'
    }
  };
}
