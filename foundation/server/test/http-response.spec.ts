import { deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getErrorResponse, getSuccessResponse } from '@ez4/server';

describe('HTTP response tests', () => {
  it('assert :: builds a success response with optional content type, body, and headers', () => {
    const response = getSuccessResponse(200, { 'x-request-id': '123' }, 'application/json', '{"ok":true}');

    deepEqual(response, {
      status: 200,
      headers: {
        'x-request-id': '123',
        'content-type': 'application/json'
      },
      body: '{"ok":true}'
    });
  });

  it('assert :: builds a success response without optional content', () => {
    const response = getSuccessResponse(204);

    deepEqual(response, {
      status: 204,
      headers: {}
    });
  });

  it('assert :: builds a JSON error response', () => {
    const response = getErrorResponse(400, { message: 'Invalid request' }, { 'x-trace-id': 'trace-id' });

    deepEqual(response, {
      status: 400,
      body: '{"message":"Invalid request"}',
      headers: {
        'content-type': 'application/json',
        'x-trace-id': 'trace-id'
      }
    });
  });
});
