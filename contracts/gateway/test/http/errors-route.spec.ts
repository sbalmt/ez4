import { ok, deepEqual } from 'assert/strict';
import { describe, it } from 'node:test';

import { InvalidServicePropertyError } from '@ez4/common/library';

import {
  registerTriggers,
  IncompleteRouteError,
  IncompleteServiceError,
  IncorrectRouteTypeError,
  InvalidHttpErrorsTypeError,
  InvalidRouteErrorsTypeError,
  InvalidRouteTypeError,
  InvalidRoutesTypeError
} from '@ez4/gateway/library';

import { parseFile } from './common/parser';

describe('http route metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete service routes', () => {
    const [error1, error2] = parseFile('incomplete-route', 2);

    ok(error1 instanceof IncompleteRouteError);
    deepEqual(error1.properties, ['path']);

    ok(error2 instanceof IncompleteRouteError);
    deepEqual(error2.properties, ['handler']);
  });

  it('assert :: invalid route property', () => {
    const [error1] = parseFile('invalid-route-property', 1);

    ok(error1 instanceof InvalidServicePropertyError);
    deepEqual(error1.propertyName, 'invalid_property');
  });

  it('assert :: invalid routes type', () => {
    const [error1, error2] = parseFile('invalid-routes-type', 2);

    ok(error1 instanceof InvalidRoutesTypeError);
    ok(error2 instanceof IncompleteServiceError);
  });

  it('assert :: invalid route type', () => {
    const [error1] = parseFile('invalid-route-type', 1);

    ok(error1 instanceof InvalidRouteTypeError);
  });

  it('assert :: incorrect route type', () => {
    const [error1] = parseFile('incorrect-route-type', 1);

    ok(error1 instanceof IncorrectRouteTypeError);
    deepEqual(error1.routeType, 'TestRoute');
  });

  it('assert :: invalid catch-all position', () => {
    const [error1, error2] = parseFile('invalid-route-catch-all', 2);

    ok(error1 instanceof IncompleteRouteError);
    deepEqual(error1.properties, ['path']);

    ok(error2 instanceof IncompleteRouteError);
    deepEqual(error2.properties, ['path']);
  });

  it('assert :: invalid HTTP errors type', () => {
    const [error1] = parseFile('invalid-http-errors-type', 1);

    ok(error1 instanceof InvalidHttpErrorsTypeError);
  });

  it('assert :: invalid route errors type', () => {
    const [error1] = parseFile('invalid-route-errors-type', 1);

    ok(error1 instanceof InvalidRouteErrorsTypeError);
  });
});
