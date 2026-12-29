import type { ModuleInvocation, ModuleInvoker } from '@ez4/emulator';
import type { EventSchema } from '@ez4/topic/utils';
import type { AnyObject } from '@ez4/utils';
import type { Topic } from '@ez4/topic';

import { getJsonEvent } from '@ez4/topic/utils';
import { getRandomUUID } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';

export type InvokerOptions = {
  schema: EventSchema;
};

export const makeInvoker = (options: InvokerOptions): ModuleInvoker => {
  const { schema } = options;

  return async (invocation: ModuleInvocation) => {
    Runtime.initialize('unknown');

    const traceId = getRandomUUID();

    const request = {
      requestId: getRandomUUID()
    };

    let currentRequest: Topic.Incoming<AnyObject> | undefined;

    try {
      await invocation.begin(request);

      Runtime.setTraceId(traceId);

      const event = await getJsonEvent(invocation.request, schema);

      currentRequest = {
        ...request,
        publishedAt: new Date(),
        traceId,
        event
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
