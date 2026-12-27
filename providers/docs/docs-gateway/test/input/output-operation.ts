import type { Http } from '@ez4/gateway';

export declare class TestApi extends Http.Service {
  name: 'Test API';

  routes: [
    /**
     * @summary Route operation summary.
     * @description Route operation description.
     */
    Http.UseRoute<{
      name: 'operationName';
      path: 'GET /route';
      handler: typeof testHandler;
    }>
  ];
}

/**
 * @summary Handler operation summary.
 * @description Handler operation description.
 */
function testHandler(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}
