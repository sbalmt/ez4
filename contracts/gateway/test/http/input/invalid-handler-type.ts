import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  // @ts-expect-error Handler must be a function.
  routes: [
    // @ts-expect-error Handler must be a function.
    Http.UseRoute<{
      path: 'GET /test';
      handler: string;
    }>
  ];
}
