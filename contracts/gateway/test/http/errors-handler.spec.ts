import { ok, deepEqual } from 'assert/strict';
import { describe, it } from 'node:test';

import { registerTriggers, IncompleteRouteError, IncompleteHandlerError } from '@ez4/gateway/library';
import { InvalidHandlerTypeError } from '@ez4/common/library';

import { parseFile } from './common/parser';

describe('http handler metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete route handler', () => {
    const [error1, error2] = parseFile('incomplete-handler', 2);

    ok(error1 instanceof IncompleteHandlerError);
    deepEqual(error1.properties, ['response']);

    ok(error2 instanceof IncompleteRouteError);
    deepEqual(error2.properties, ['handler']);
  });

  it('assert :: invalid route handler type', () => {
    const [error1, error2] = parseFile('invalid-handler-type', 2);

    ok(error1 instanceof InvalidHandlerTypeError);

    ok(error2 instanceof IncompleteRouteError);
    deepEqual(error2.properties, ['handler']);
  });
});
