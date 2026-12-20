import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  // @ts-expect-error HTTP errors must be an object.
  routes: [
    // @ts-expect-error HTTP errors must be an object.
    Http.UseRoute<{
      path: 'GET /test';
      handler: typeof testHandler;
      httpErrors: string;
    }>
  ];
}

function testHandler(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}
