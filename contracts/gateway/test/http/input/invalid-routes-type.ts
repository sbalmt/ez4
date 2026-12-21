import type { Http } from '@ez4/gateway';

export interface NotRoutes {
  value: string;
}

export declare class ReferencedRoutesService extends Http.Service {
  // @ts-expect-error Routes must be a tuple.
  routes: NotRoutes;
}
