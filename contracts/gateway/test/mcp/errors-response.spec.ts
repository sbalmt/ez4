import { ok, equal, deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { IncorrectResponseTypeError, IncompleteHandlerError, InvalidResponseTypeError, registerTriggers } from '@ez4/gateway/library';
import { InvalidServicePropertyError } from '@ez4/common/library';

import { parseFile } from './common/parser';

describe('mcp response metadata errors', () => {
  registerTriggers();

  it('assert :: incorrect response', () => {
    const [error1, error2, error3] = parseFile('incorrect-response', 3);

    ok(error1 instanceof IncorrectResponseTypeError);
    equal(error1.baseType, 'Http.McpResponse');
    equal(error1.responseType, 'TestResponse');

    ok(error2 instanceof IncompleteHandlerError);
    deepEqual(error2.properties, ['response']);

    ok(error3 instanceof IncompleteHandlerError);
    deepEqual(error3.properties, ['handler']);
  });

  it('assert :: invalid response (declaration)', () => {
    const [error1, error2, error3] = parseFile('invalid-response-class', 3);

    ok(error1 instanceof InvalidResponseTypeError);
    equal(error1.baseType, 'Http.McpResponse');

    ok(error2 instanceof IncompleteHandlerError);
    deepEqual(error2.properties, ['response']);

    ok(error3 instanceof IncompleteHandlerError);
    deepEqual(error3.properties, ['handler']);
  });

  it('assert :: invalid response (property)', () => {
    const [error1] = parseFile('invalid-response-property', 1);

    ok(error1 instanceof InvalidServicePropertyError);
    deepEqual(error1.propertyName, 'invalid_property');
  });

  it('assert :: invalid structured content schema', () => {
    const [error1] = parseFile('invalid-structured-content', 1);

    ok(error1 instanceof InvalidResponseTypeError);
    equal(error1.baseType, 'Http.McpResponse');
  });
});
