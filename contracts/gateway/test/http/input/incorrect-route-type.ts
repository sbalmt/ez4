import type { Http } from '@ez4/gateway';

export interface TestRoute {
  path: 'GET /test';
  handler: typeof testHandler;
}

export declare class TestService extends Http.Service {
  routes: [TestRoute];
}

function testHandler(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}
