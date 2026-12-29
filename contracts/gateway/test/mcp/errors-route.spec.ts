import { ok, deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { IncompleteRouteError, InvalidMcpErrorsTypeError, registerTriggers } from '@ez4/gateway/library';
import { InvalidServicePropertyError } from '@ez4/common/library';

import { parseFile } from './common/parser';

describe('mcp route metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete route', () => {
    const [error1, error2, error3] = parseFile('incomplete-route', 3);

    ok(error1 instanceof IncompleteRouteError);
    deepEqual(error1.properties, ['path']);

    ok(error2 instanceof IncompleteRouteError);
    deepEqual(error2.properties, ['tools']);

    ok(error3 instanceof IncompleteRouteError);
    deepEqual(error3.properties, ['name']);
  });

  it('assert :: invalid route (property)', () => {
    const [error1] = parseFile('invalid-route-property', 1);

    ok(error1 instanceof InvalidServicePropertyError);
    deepEqual(error1.propertyName, 'invalid_property');
  });

  it('assert :: invalid MCP errors type', () => {
    const [error] = parseFile('invalid-mcp-errors-type', 1);

    ok(error instanceof InvalidMcpErrorsTypeError);
  });
});
