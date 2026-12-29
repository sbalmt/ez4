import type { ServiceErrorContext } from '@ez4/runtime';

import {
  HttpBadRequestError,
  HttpUnauthorizedError,
  HttpForbiddenError,
  HttpNotFoundError,
  HttpMethodNotAllowedError,
  HttpRequestTimeoutError,
  HttpGoneError,
  HttpPayloadTooLargeError,
  HttpConflictError,
  HttpUnsupportedMediaTypeError,
  HttpUnprocessableEntityError,
  HttpTooManyRequestsError,
  HttpInternalServerError,
  HttpNotImplementedError,
  HttpBadGatewayError,
  HttpServiceUnavailableError,
  HttpGatewayTimeoutError,
  HttpError
} from '@ez4/gateway';

/**
 * Get a JSON error response for the given HTTP error.
 *
 * @returns Returns an error response containing `status`, `message` and `details`.
 */
export const getJsonError = ({ status, message, context }: HttpError) => {
  return {
    status,
    body: {
      type: 'error',
      message,
      context
    }
  };
};

/**
 * Get an exception based on the given HTTP status code.
 *
 * @param status HTTP status code.
 * @param message Exception message.
 * @param context Exception context.
 * @returns Returns the corresponding exception.
 */
export const getHttpException = (status: number, message: string, context?: ServiceErrorContext) => {
  switch (status) {
    case 400:
      return new HttpBadRequestError(message, context);

    case 401:
      return new HttpUnauthorizedError(message, context);

    case 403:
      return new HttpForbiddenError(message, context);

    case 404:
      return new HttpNotFoundError(message, context);

    case 405:
      return new HttpMethodNotAllowedError(message, context);

    case 408:
      return new HttpRequestTimeoutError(message, context);

    case 409:
      return new HttpConflictError(message, context);

    case 410:
      return new HttpGoneError(message, context);

    case 413:
      return new HttpPayloadTooLargeError(message, context);

    case 415:
      return new HttpUnsupportedMediaTypeError(message, context);

    case 422:
      return new HttpUnprocessableEntityError(message, context);

    case 429:
      return new HttpTooManyRequestsError(message, context);

    case 500:
      return new HttpInternalServerError(message, context);

    case 501:
      return new HttpNotImplementedError(message, context);

    case 502:
      return new HttpBadGatewayError(message, context);

    case 503:
      return new HttpServiceUnavailableError(message, context);

    case 504:
      return new HttpGatewayTimeoutError(message, context);

    default:
      return new HttpError(status, message, context);
  }
};
