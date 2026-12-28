import type { Service } from '@ez4/common';
import type { Http } from '@ez4/gateway';
import type { AuthProvider } from '../provider';

import { HttpUnauthorizedError } from '@ez4/gateway';

declare class HeaderAuthorizer implements Http.AuthRequest {
  headers: {
    authorization: string;
  };
}

declare class AuthorizerResponse implements Http.AuthResponse {
  permissions: string[];

  identity: {
    user: string;
  };
}

export function authorize(request: Http.AuthIncoming<HeaderAuthorizer>, { variables }: Service.Context<AuthProvider>): AuthorizerResponse {
  if (request.headers.authorization !== `Bearer ${variables.MCP_API_KEY}`) {
    throw new HttpUnauthorizedError();
  }

  return {
    permissions: ['mcp:tools', 'tools:add', 'tools:echo', 'tools:error'],
    identity: {
      user: 'mcp-user'
    }
  };
}
