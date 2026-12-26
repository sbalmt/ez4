import type { ModuleInvocation, ModuleInvoker, ProviderContext } from '@ez4/emulator';
import type { MessageSchema } from '@ez4/queue/utils';
import type { ValidationCustomContext } from '@ez4/validator';
import type { AnyObject } from '@ez4/utils';
import type { Queue } from '@ez4/queue';

import { getJsonMessage, resolveValidation } from '@ez4/queue/utils';
import { getRandomUUID } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';

import { ProviderEvent } from '../types/events';

export type InvokerOptions = {
  schema: MessageSchema;
};

export const makeInvoker = (options: InvokerOptions, context: ProviderContext): ModuleInvoker => {
  const { schema } = options;
  const { notify } = context;

  return async (invocation: ModuleInvocation) => {
    Runtime.initialize('unknown');

    const traceId = getRandomUUID();

    const request = {
      requestId: getRandomUUID()
    };

    const onCustomValidation = (value: unknown, { type }: ValidationCustomContext) => {
      return resolveValidation(value, invocation.context, type);
    };

    let currentRequest: Queue.Incoming<AnyObject> | undefined;

    try {
      await invocation.begin(request);

      Runtime.setTraceId(traceId);

      const message = await getJsonMessage(invocation.request, schema, onCustomValidation);

      const retry = (options?: Queue.RetryOptions) => {
        notify(ProviderEvent.PutMessage, {
          message: invocation.request,
          delay: options?.delay
        });

        return Promise.resolve();
      };

      currentRequest = {
        ...request,
        message,
        sentAt: new Date(),
        maxAttempts: 1,
        attempt: 1,
        traceId,
        retry
      };

      await invocation.ready(currentRequest);

      const response = await invocation.invoke(currentRequest);

      await invocation.done(currentRequest);

      return response;
    } catch (error) {
      await invocation.error(error, currentRequest ?? request);

      throw error;
    } finally {
      await invocation.end(request);
    }
  };
};
