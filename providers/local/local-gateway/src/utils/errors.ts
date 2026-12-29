import type { WorkerError } from '@ez4/emulator';

import {
  HttpBadRequestError,
  HttpConflictError,
  HttpError,
  HttpForbiddenError,
  HttpGoneError,
  HttpInternalServerError,
  HttpNotFoundError,
  HttpServiceUnavailableError,
  HttpTooManyRequestsError,
  HttpUnauthorizedError,
  HttpUnprocessableEntityError,
  HttpUnsupportedMediaTypeError
} from '@ez4/gateway';

export const reconstructGatewayError = (error: WorkerError) => {
  const data = {
    ...error.data,
    stack: error.stack
  };

  switch (error.name) {
    case HttpError.name: {
      return Object.assign(new HttpError(-1, error.message), data);
    }

    case HttpBadRequestError.name: {
      return Object.assign(new HttpBadRequestError(error.message), data);
    }

    case HttpUnauthorizedError.name: {
      return Object.assign(new HttpUnauthorizedError(error.message), data);
    }

    case HttpForbiddenError.name: {
      return Object.assign(new HttpForbiddenError(error.message), data);
    }

    case HttpNotFoundError.name: {
      return Object.assign(new HttpNotFoundError(error.message), data);
    }

    case HttpConflictError.name: {
      return Object.assign(new HttpConflictError(error.message), data);
    }

    case HttpGoneError.name: {
      return Object.assign(new HttpGoneError(error.message), data);
    }

    case HttpUnsupportedMediaTypeError.name: {
      return Object.assign(new HttpUnsupportedMediaTypeError(error.message), data);
    }

    case HttpUnprocessableEntityError.name: {
      return Object.assign(new HttpUnprocessableEntityError(error.message), data);
    }

    case HttpTooManyRequestsError.name: {
      return Object.assign(new HttpTooManyRequestsError(error.message), data);
    }

    case HttpInternalServerError.name: {
      return Object.assign(new HttpInternalServerError(error.message), data);
    }

    case HttpServiceUnavailableError.name: {
      return Object.assign(new HttpServiceUnavailableError(error.message), data);
    }

    default: {
      return undefined;
    }
  }
};
