import type { HttpPreferences, McpRequest, McpResponse } from '@ez4/gateway/library';
import type { ModuleInvocation, ModuleInvoker } from '@ez4/emulator';
import type { ValidationCustomContext } from '@ez4/validator';
import type { AnyObject } from '@ez4/utils';
import type { Http } from '@ez4/gateway';
import type { InvokerIncoming } from '../../types/invoker';

import { resolveMcpToolResponse, resolveTraceId, resolveValidation } from '@ez4/gateway/utils';
import { McpInvalidParamsError } from '@ez4/gateway';
import { getRandomUUID } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';
import { ServiceError } from '@ez4/runtime';

import { getIncomingMcpArguments } from '../../utils/mcp/arguments';
import { getIncomingRequestIdentity } from '../../utils/identity';

export type McpInvokerOptions = {
  request: McpRequest;
  preferences?: HttpPreferences;
  response: McpResponse;
};

export const makeMcpToolInvoker = (options: McpInvokerOptions): ModuleInvoker<Http.McpResponse> => {
  const { preferences } = options;

  return async (invocation: ModuleInvocation<Http.McpResponse>) => {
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

      const { arguments: argumentsSchema, identity } = options.request;

      Object.assign(
        request,
        await getIncomingRequestIdentity(identity, original.identity, onCustomValidation, (error) => {
          if (error instanceof ServiceError) {
            return new McpInvalidParamsError(error.message, error.context);
          }

          if (error instanceof Error) {
            return new McpInvalidParamsError(error.message);
          }

          return error;
        })
      );
      Object.assign(request, await getIncomingMcpArguments(argumentsSchema, incoming.arguments, preferences, onCustomValidation));

      await invocation.ready(request);

      const response = await invocation.invoke(request);

      await invocation.done(request);

      return resolveMcpToolResponse(options.response, response, preferences);
    } catch (error) {
      await invocation.error(error, request);

      throw error;
    } finally {
      await invocation.end(request);
    }
  };
};
