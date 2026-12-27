import { equal, throws } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { HttpForbiddenError } from '@ez4/gateway';
import { assertRequiredPermissions, hasRequiredPermissions } from '@ez4/gateway/utils';

describe('gateway permission utils', () => {
  it('assert :: checks all required permissions', () => {
    equal(hasRequiredPermissions(['tools:read', 'tools:write'], ['tools:read']), true);
    equal(hasRequiredPermissions(['tools:read'], ['tools:read', 'tools:write']), false);
    equal(hasRequiredPermissions(undefined, undefined), true);
  });

  it('assert :: rejects missing permissions', () => {
    throws(() => assertRequiredPermissions([], ['tools:read']), HttpForbiddenError);
  });
});
