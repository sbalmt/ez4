import type { WsResponse } from '@ez4/gateway/library';
import type { HttpError, Ws } from '@ez4/gateway';

import { getJsonError, resolveResponseBody } from '@ez4/gateway/utils';
import { isScalarSchema } from '@ez4/schema';

export const getWsSuccessResponse = (metadata: WsResponse, response: Ws.Response, preferences?: Ws.Preferences) => {
  const { body } = response;

  if (!metadata.body || !body) {
    return undefined;
  }

  if (!isScalarSchema(metadata.body)) {
    return JSON.stringify(resolveResponseBody(body, metadata.body, preferences));
  }

  return body.toString();
};

export const getWsErrorResponse = (error: HttpError) => {
  const { body } = getJsonError(error);

  return JSON.stringify(body);
};
