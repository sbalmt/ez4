import { deepEqual } from 'node:assert';
import { describe, it } from 'node:test';

import { getRpcErrorResponse, getRpcSuccessResponse } from '@ez4/gateway/utils';

describe('json rpc utils', () => {
  it('assert :: get success response', () => {
    deepEqual(getRpcSuccessResponse(1, { ok: true }), {
      jsonrpc: '2.0',
      id: 1,
      result: {
        ok: true
      }
    });
  });

  it('assert :: get error response', () => {
    deepEqual(
      getRpcErrorResponse(null, {
        code: -32600,
        message: 'Invalid Request'
      }),
      {
        jsonrpc: '2.0',
        id: null,
        error: {
          code: -32600,
          message: 'Invalid Request'
        }
      }
    );
  });
});
