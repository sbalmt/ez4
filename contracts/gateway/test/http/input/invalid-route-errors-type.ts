import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  // @ts-expect-error HTTP error entries must be tuples.
  routes: [
    // @ts-expect-error HTTP error entries must be tuples.
    Http.UseRoute<{
      path: 'GET /test';
      handler: typeof testHandler;
      httpErrors: {
        404: string;
      };
    }>
  ];
}

function testHandler(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}
