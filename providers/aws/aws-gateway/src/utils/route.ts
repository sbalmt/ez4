import { RouteCatchAll, isCatchAllRoute } from '@ez4/gateway/library';

export const formatRoutePath = (routePath: string) => {
  return isCatchAllRoute(routePath) ? `${routePath.slice(0, -RouteCatchAll.length)}{proxy+}` : routePath;
};
