import type { WsEvent, WsPreferences, WsRequest, WsResponse } from '@ez4/gateway/library';
import type { ModuleInvocation, ModuleInvoker } from '@ez4/emulator';
import type { ValidationCustomContext } from '@ez4/validator';
import type { AnyObject } from '@ez4/utils';
import type { Ws } from '@ez4/gateway';
import type { InvokerIncoming } from '../../types/invoker';

import { resolveTraceId, resolveValidation } from '@ez4/gateway/utils';
import { getRandomUUID } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';

import { getWsErrorResponse, getWsSuccessResponse } from '../../utils/ws/response';
import { getIncomingRequestIdentity } from '../../utils/request/identity';
import { getIncomingRequestBody } from '../../utils/request/body';

export type WsMessageInvokerOptions = {
  request?: WsRequest | WsEvent;
  preferences?: WsPreferences;
  response: WsResponse;
};

export const makeWsMessageInvoker = (options: WsMessageInvokerOptions): ModuleInvoker<Ws.Response> => {
  const { preferences } = options;

  return async (invocation: ModuleInvocation<Ws.Response>) => {
    const original = invocation.request as InvokerIncoming;

    Runtime.initialize('unknown');

    const traceId = resolveTraceId(undefined);

    Runtime.setTraceId(traceId);

    const request: AnyObject = {
      connectionId: original.connectionId,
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
        const { body, identity } = options.request;

        Object.assign(request, await getIncomingRequestIdentity(identity, original.identity, onCustomValidation));
        Object.assign(request, await getIncomingRequestBody(body, incoming.body, incoming.preferences, onCustomValidation));
      }

      await invocation.ready(request);

      const response = await invocation.invoke(request);

      await invocation.done(request);

      return getWsSuccessResponse(options.response, response, preferences);
    } catch (error) {
      await invocation.error(error, request);

      if (error instanceof Error) {
        return getWsErrorResponse(error);
      }

      throw error;
    } finally {
      await invocation.end(request);
    }
  };
};
