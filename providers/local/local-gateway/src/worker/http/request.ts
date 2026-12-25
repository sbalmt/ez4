import type { HttpErrors, HttpPreferences, HttpRequest, HttpResponse } from '@ez4/gateway/library';
import type { ModuleInvocation, ModuleInvoker } from '@ez4/emulator';
import type { ValidationCustomContext } from '@ez4/validator';
import type { AnyObject } from '@ez4/utils';
import type { Http } from '@ez4/gateway';
import type { InvokerIncoming } from '../../types/invoker';

import { resolveTraceId, resolveValidation } from '@ez4/gateway/utils';
import { getRandomUUID } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';

import { getHttpErrorResponse, getHttpSuccessResponse } from '../../utils/http/response';

import { getIncomingRequestBody } from '../../utils/request/body';
import { getIncomingRequestHeaders } from '../../utils/request/headers';
import { getIncomingRequestIdentity } from '../../utils/request/identity';
import { getIncomingRequestParameters } from '../../utils/request/parameters';
import { getIncomingRequestQuery } from '../../utils/request/query';

export type HttpRequestInvokerOptions = {
  request?: HttpRequest;
  preferences?: HttpPreferences;
  response: HttpResponse;
  httpErrors?: HttpErrors;
};

export const makeHttpRequestInvoker = (options: HttpRequestInvokerOptions): ModuleInvoker<Http.Response> => {
  const { preferences } = options;

  return async (invocation: ModuleInvocation<Http.Response>) => {
    const original = invocation.request as InvokerIncoming;

    Runtime.initialize('unknown');

    const traceId = resolveTraceId(original.headers?.['x-trace-id']);

    Runtime.setTraceId(traceId);

    const request: AnyObject = {
      method: original.method,
      path: original.path,
      data: original.body,
      requestId: getRandomUUID(),
      timestamp: new Date(),
      encoded: false,
      traceId
    };

    const incoming = {
      ...original,
      preferences
    };

    const onCustomValidation = (value: unknown, { type }: ValidationCustomContext) => {
      return resolveValidation(value, invocation.context, type);
    };

    try {
      await invocation.begin(request);

      if (options.request) {
        const { body, headers, identity, parameters, query } = options.request;

        Object.assign(request, await getIncomingRequestIdentity(identity, original.identity, onCustomValidation));
        Object.assign(request, await getIncomingRequestHeaders(headers, incoming.headers, onCustomValidation));
        Object.assign(request, await getIncomingRequestParameters(parameters, incoming.parameters, onCustomValidation));
        Object.assign(request, await getIncomingRequestQuery(query, incoming.query, incoming.preferences, onCustomValidation));
        Object.assign(request, await getIncomingRequestBody(body, incoming.body, incoming.preferences, onCustomValidation));
      }

      await invocation.ready(request);

      const response = await invocation.invoke(request);

      await invocation.done(request);

      return getHttpSuccessResponse(options.response, response, preferences);
    } catch (error) {
      await invocation.error(error, request);

      if (error instanceof Error) {
        return getHttpErrorResponse(error, options.httpErrors);
      }

      throw error;
    } finally {
      await invocation.end(request);
    }
  };
};
