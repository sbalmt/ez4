import type { ServiceErrorContext } from '@ez4/runtime';

import { HttpError } from '../services/errors/http';

/**
 * HTTP client timeout error.
 */
export class HttpClientTimeoutError extends Error {
  constructor(message?: string) {
    super(message || 'Client request timed out');
  }
}

/**
 * HTTP Method Not Allowed error.
 */
export class HttpMethodNotAllowedError extends HttpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(405, message || 'Method not allowed', context);
  }
}

/**
 * HTTP Request Timeout error.
 */
export class HttpRequestTimeoutError extends HttpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(408, message || 'Request timeout', context);
  }
}

/**
 * HTTP Payload Too Large error.
 */
export class HttpPayloadTooLargeError extends HttpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(413, message || 'Payload too large', context);
  }
}

/**
 * HTTP Not Implemented error.
 */
export class HttpNotImplementedError extends HttpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(501, message || 'Not implemented', context);
  }
}

/**
 * HTTP Bad Gateway error.
 */
export class HttpBadGatewayError extends HttpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(502, message || 'Bad gateway', context);
  }
}

/**
 * HTTP Gateway Timeout error.
 */
export class HttpGatewayTimeoutError extends HttpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(504, message || 'Gateway timeout', context);
  }
}
