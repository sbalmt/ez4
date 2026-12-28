import type { HttpErrors, HttpResponse } from '@ez4/gateway/library';
import type { HttpHeaders } from '@ez4/server';
import type { Http } from '@ez4/gateway';

import { getJsonError, getMappedHttpError, resolveResponseBody } from '@ez4/gateway/utils';
import { getErrorResponse, getSuccessResponse } from '@ez4/server';
import { isScalarSchema } from '@ez4/schema';
import { HttpError } from '@ez4/gateway';
import { Runtime } from '@ez4/runtime';

export const getHttpSuccessResponse = (metadata: HttpResponse, response: Http.Response, preferences?: Http.Preferences) => {
  const traceId = Runtime.getTraceId();

  const { status, body } = response;

  const headers: HttpHeaders = {
    ...response.headers,
    ...(traceId && {
      'x-trace-id': traceId
    })
  };

  if (!metadata.body || !body) {
    return getSuccessResponse(status, headers);
  }

  if (isScalarSchema(metadata.body)) {
    const contentType = headers?.['content-type'] ?? 'application/octet-stream';

    return getSuccessResponse(status, headers, contentType, body.toString());
  }

  const payload = JSON.stringify(resolveResponseBody(body, metadata.body, preferences));

  return getSuccessResponse(status, headers, 'application/json', payload);
};

export const getHttpErrorResponse = (error: Error, errorsMap?: HttpErrors | null, traceId?: string) => {
  const headers = traceId ? { ['x-trace-id']: traceId } : undefined;

  if (error instanceof HttpError) {
    const { status, body } = getJsonError(error);

    return getErrorResponse(status, body, headers);
  }

  if (error && errorsMap) {
    const httpError = getMappedHttpError(error, errorsMap);

    if (httpError) {
      const { status, body } = getJsonError(httpError);

      return getErrorResponse(status, body, headers);
    }
  }

  throw error;
};
