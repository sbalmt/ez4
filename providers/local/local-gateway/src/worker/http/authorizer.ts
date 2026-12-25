import type { AuthRequest, HttpErrors, HttpPreferences } from '@ez4/gateway/library';
import type { ModuleInvocation, ModuleInvoker } from '@ez4/emulator';
import type { ValidationCustomContext } from '@ez4/validator';
import type { AnyObject } from '@ez4/utils';
import type { InvokerIncoming } from '../../types/invoker';

import { resolveTraceId, resolveValidation } from '@ez4/gateway/utils';
import { getRandomUUID } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';

import { getIncomingRequestHeaders } from '../../utils/request/headers';
import { getIncomingRequestParameters } from '../../utils/request/parameters';
import { getIncomingRequestQuery } from '../../utils/request/query';
import { getHttpErrorResponse } from '../../utils/http/response';

export type HttpAuthorizerInvokerOptions = {
  request?: AuthRequest;
  preferences?: HttpPreferences;
  httpErrors?: HttpErrors;
};

export const makeHttpAuthorizerInvoker = (options: HttpAuthorizerInvokerOptions): ModuleInvoker => {
  const { preferences } = options;

  return async (invocation: ModuleInvocation) => {
    const original = invocation.request as InvokerIncoming;

    Runtime.initialize('unknown');

    const traceId = resolveTraceId(original.headers?.['x-trace-id']);

    Runtime.setTraceId(traceId);

    const request: AnyObject = {
      method: original.method,
      path: original.path,
      requestId: getRandomUUID(),
      timestamp: new Date(),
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
        const { headers, parameters, query } = options.request;

        Object.assign(request, await getIncomingRequestHeaders(headers, incoming.headers, onCustomValidation));
        Object.assign(request, await getIncomingRequestParameters(parameters, incoming.parameters, onCustomValidation));
        Object.assign(request, await getIncomingRequestQuery(query, incoming.query, incoming.preferences, onCustomValidation));
      }

      await invocation.ready(request);

      const response = await invocation.invoke(request);

      await invocation.done(request);

      return response;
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
