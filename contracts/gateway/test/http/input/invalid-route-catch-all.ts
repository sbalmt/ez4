import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [
    Http.UseRoute<{
      path: 'GET /files/{*}/current';
      handler: typeof handler;
    }>,
    Http.UseRoute<{
      path: 'GET /files/{*}/{*}';
      handler: typeof handler;
    }>
  ];
}

function handler(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}
