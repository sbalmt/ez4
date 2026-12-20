import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  // @ts-expect-error Routes must contain route types.
  routes: [string];
}
