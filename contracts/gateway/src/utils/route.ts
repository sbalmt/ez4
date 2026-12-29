/**
 * Catch-all path pattern.
 */
export const RouteCatchAll = '{*}';

/**
 * Check if the path ends with a catch-all pattern.
 */
export const isCatchAllRoute = (path: string) => {
  return path.endsWith(`/${RouteCatchAll}`);
};

/**
 * Check if the catch-all path pattern is valid.
 */
export const isValidCatchAllRoute = (path: string) => {
  const index = path.indexOf(RouteCatchAll);

  if (isCatchAllRoute(path) && path.lastIndexOf(RouteCatchAll) === index) {
    return true;
  }

  return index === -1;
};
