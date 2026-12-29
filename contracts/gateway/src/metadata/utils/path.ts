import type { HttpPath, HttpVerb } from '../../services/http/path';

import { isValidCatchAllRoute } from '../../utils/route';

const ALL_VERBS = new Set<HttpVerb>(['ANY', 'GET', 'POST', 'HEAD', 'PUT', 'PATCH', 'DELETE', 'OPTIONS']);

export const isHttpPath = (path: string): path is HttpPath => {
  const [verb] = path.split(' ', 1) as [HttpVerb];

  if (ALL_VERBS.has(verb)) {
    return isValidCatchAllRoute(path);
  }

  return false;
};
