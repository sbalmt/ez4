import { deepEqual, equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getMatchingRoute } from '../src/utils/route';

describe('local gateway route matching', () => {
  it('assert :: matches terminal catch-all paths', () => {
    const routes = {
      '/files/{*}': {
        name: 'files'
      }
    };

    const emptyResult = getMatchingRoute(routes, {
      method: 'GET',
      path: '/files',
      headers: {},
      query: {}
    });

    const matchingResult = getMatchingRoute(routes, {
      method: 'GET',
      path: '/files/images/logo.png',
      headers: {},
      query: {}
    });

    equal(emptyResult, undefined);

    deepEqual(matchingResult, {
      name: 'files',
      method: 'GET',
      path: '/files/images/logo.png',
      headers: {},
      query: {},
      parameters: {}
    });
  });

  it('assert :: prefers specific routes over terminal catch-all routes', () => {
    const routes = {
      '/files/current': {
        name: 'specific'
      },
      '/files/{*}': {
        name: 'catch-all'
      }
    };

    const result = getMatchingRoute(routes, {
      method: 'GET',
      path: '/files/current',
      headers: {},
      query: {}
    });

    equal(result?.name, 'specific');
  });
});
