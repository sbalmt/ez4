import { ok, deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { IncompleteHandlerError, registerTriggers } from '@ez4/gateway/library';

import { parseFile } from './common/parser';

describe('mcp tool metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete tool', () => {
    const [error1] = parseFile('invalid-tool', 1);

    ok(error1 instanceof IncompleteHandlerError);
    deepEqual(error1.properties, ['handler']);
  });
});
