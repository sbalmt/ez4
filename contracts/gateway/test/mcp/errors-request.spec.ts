import { ok, equal, deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { IncorrectRequestTypeError, IncompleteHandlerError, InvalidRequestTypeError, registerTriggers } from '@ez4/gateway/library';
import { InvalidServicePropertyError } from '@ez4/common/library';

import { parseFile } from './common/parser';

describe('mcp request metadata errors', () => {
  registerTriggers();

  it('assert :: incorrect request', () => {
    const [error1, error2, error3] = parseFile('incorrect-request', 3);

    ok(error1 instanceof IncorrectRequestTypeError);
    equal(error1.baseType, 'Http.McpRequest');
    equal(error1.requestType, 'TestRequest');

    ok(error2 instanceof IncompleteHandlerError);
    deepEqual(error2.properties, ['request']);

    ok(error3 instanceof IncompleteHandlerError);
    deepEqual(error3.properties, ['handler']);
  });

  it('assert :: invalid request (declaration)', () => {
    const [error1, error2, error3] = parseFile('invalid-request-class', 3);

    ok(error1 instanceof InvalidRequestTypeError);
    equal(error1.baseType, 'Http.McpRequest');

    ok(error2 instanceof IncompleteHandlerError);
    deepEqual(error2.properties, ['request']);

    ok(error3 instanceof IncompleteHandlerError);
    deepEqual(error3.properties, ['handler']);
  });

  it('assert :: invalid request (property)', () => {
    const [error1] = parseFile('invalid-request-property', 1);

    ok(error1 instanceof InvalidServicePropertyError);
    deepEqual(error1.propertyName, 'invalid_property');
  });

  it('assert :: invalid arguments schema', () => {
    const [error1, error2, error3] = parseFile('invalid-arguments', 3);

    ok(error1 instanceof InvalidRequestTypeError);
    equal(error1.baseType, 'Http.McpRequest');

    ok(error2 instanceof IncompleteHandlerError);
    deepEqual(error2.properties, ['request']);

    ok(error3 instanceof IncompleteHandlerError);
    deepEqual(error3.properties, ['handler']);
  });
});
