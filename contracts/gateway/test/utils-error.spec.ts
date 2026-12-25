import { deepEqual, equal, ok } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { getHttpException, getJsonError } from '@ez4/gateway/utils';

import {
  HttpBadRequestError,
  HttpConflictError,
  HttpError,
  HttpForbiddenError,
  HttpMethodNotAllowedError,
  HttpRequestTimeoutError,
  HttpGoneError,
  HttpPayloadTooLargeError,
  HttpNotFoundError,
  HttpTooManyRequestsError,
  HttpUnauthorizedError,
  HttpUnprocessableEntityError,
  HttpUnsupportedMediaTypeError,
  HttpInternalServerError,
  HttpNotImplementedError,
  HttpBadGatewayError,
  HttpServiceUnavailableError,
  HttpGatewayTimeoutError
} from '@ez4/gateway';

describe('http error utils', () => {
  it('assert :: map bad request', () => {
    const error = getHttpException(400, 'Bad request', { reason: 'test' });

    ok(error instanceof HttpBadRequestError);

    equal(error.status, 400);
    equal(error.message, 'Bad request');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map unauthorized', () => {
    const error = getHttpException(401, 'Unauthorized', { reason: 'test' });

    ok(error instanceof HttpUnauthorizedError);

    equal(error.status, 401);
    equal(error.message, 'Unauthorized');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map forbidden', () => {
    const error = getHttpException(403, 'Forbidden', { reason: 'test' });

    ok(error instanceof HttpForbiddenError);

    equal(error.status, 403);
    equal(error.message, 'Forbidden');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map not found', () => {
    const error = getHttpException(404, 'Not found', { reason: 'test' });

    ok(error instanceof HttpNotFoundError);

    equal(error.status, 404);
    equal(error.message, 'Not found');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map conflict', () => {
    const error = getHttpException(409, 'Conflict', { reason: 'test' });

    ok(error instanceof HttpConflictError);

    equal(error.status, 409);
    equal(error.message, 'Conflict');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map method not allowed', () => {
    const error = getHttpException(405, 'Method not allowed', { reason: 'test' });

    ok(error instanceof HttpMethodNotAllowedError);

    equal(error.status, 405);
    equal(error.message, 'Method not allowed');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map request timeout', () => {
    const error = getHttpException(408, 'Request timeout', { reason: 'test' });

    ok(error instanceof HttpRequestTimeoutError);

    equal(error.status, 408);
    equal(error.message, 'Request timeout');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map gone', () => {
    const error = getHttpException(410, 'Gone', { reason: 'test' });

    ok(error instanceof HttpGoneError);

    equal(error.status, 410);
    equal(error.message, 'Gone');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map payload too large', () => {
    const error = getHttpException(413, 'Payload too large', { reason: 'test' });

    ok(error instanceof HttpPayloadTooLargeError);

    equal(error.status, 413);
    equal(error.message, 'Payload too large');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map too many requests', () => {
    const error = getHttpException(429, 'Too many requests', { reason: 'test' });

    ok(error instanceof HttpTooManyRequestsError);

    equal(error.status, 429);
    equal(error.message, 'Too many requests');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map internal server error', () => {
    const error = getHttpException(500, 'Internal server error', { reason: 'test' });

    ok(error instanceof HttpInternalServerError);

    equal(error.status, 500);
    equal(error.message, 'Internal server error');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map not implemented', () => {
    const error = getHttpException(501, 'Not implemented', { reason: 'test' });

    ok(error instanceof HttpNotImplementedError);

    equal(error.status, 501);
    equal(error.message, 'Not implemented');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map bad gateway', () => {
    const error = getHttpException(502, 'Bad gateway', { reason: 'test' });

    ok(error instanceof HttpBadGatewayError);

    equal(error.status, 502);
    equal(error.message, 'Bad gateway');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map service unavailable', () => {
    const error = getHttpException(503, 'Service unavailable', { reason: 'test' });

    ok(error instanceof HttpServiceUnavailableError);

    equal(error.status, 503);
    equal(error.message, 'Service unavailable');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map gateway timeout', () => {
    const error = getHttpException(504, 'Gateway timeout', { reason: 'test' });

    ok(error instanceof HttpGatewayTimeoutError);

    equal(error.status, 504);
    equal(error.message, 'Gateway timeout');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map unsupported media type', () => {
    const error = getHttpException(415, 'Unsupported media type', { reason: 'test' });

    ok(error instanceof HttpUnsupportedMediaTypeError);

    equal(error.status, 415);
    equal(error.message, 'Unsupported media type');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map unprocessable entity', () => {
    const error = getHttpException(422, 'Unprocessable entity', { reason: 'test' });

    ok(error instanceof HttpUnprocessableEntityError);

    equal(error.status, 422);
    equal(error.message, 'Unprocessable entity');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: map unsupported status', () => {
    const error = getHttpException(599, 'Unknown status', { reason: 'test' });

    ok(error instanceof HttpError);

    equal(error.constructor, HttpError);
    equal(error.status, 599);
    equal(error.message, 'Unknown status');

    deepEqual(error.context, { reason: 'test' });
  });

  it('assert :: format error (with context)', () => {
    const error = getHttpException(400, 'Bad request', { reason: 'test' });

    deepEqual(getJsonError(error), {
      status: 400,
      body: {
        type: 'error',
        message: 'Bad request',
        context: {
          reason: 'test'
        }
      }
    });
  });

  it('assert :: format error (without context)', () => {
    const error = getHttpException(400, 'Bad request');

    deepEqual(getJsonError(error), {
      status: 400,
      body: {
        type: 'error',
        message: 'Bad request',
        context: undefined
      }
    });
  });
});
