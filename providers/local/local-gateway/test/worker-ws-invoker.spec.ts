import { deepEqual, equal, notEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { HttpNotFoundError } from '@ez4/gateway';
import { SchemaType } from '@ez4/schema';
import { Runtime } from '@ez4/runtime';

import { makeWsAuthorizerInvoker } from '../src/worker/ws/authorizer';
import { makeWsConnectionInvoker } from '../src/worker/ws/connection';
import { makeWsMessageInvoker } from '../src/worker/ws/message';
import { makeInvocation } from './common/invocation';

describe('worker ws invoker', () => {
  it('assert :: prepares ws authorizer requests', async () => {
    let receivedRequest: Record<string, unknown> | undefined;
    const { invocation } = makeInvocation((request) => {
      receivedRequest = request;
      return {
        identity: {}
      };
    });

    invocation.request = {
      headers: {
        authorization: 'Bearer token'
      },
      query: {
        page: '2'
      }
    };

    const invoke = makeWsAuthorizerInvoker({
      request: {
        headers: {
          type: SchemaType.Object,
          properties: {
            authorization: {
              type: SchemaType.String
            }
          }
        },
        query: {
          type: SchemaType.Object,
          properties: {
            page: {
              type: SchemaType.String
            }
          }
        }
      }
    });

    await invoke(invocation);

    deepEqual(receivedRequest?.headers, {
      authorization: 'Bearer token'
    });
    deepEqual(receivedRequest?.query, {
      page: '2'
    });
  });

  it('assert :: prepares ws connection requests', async () => {
    let receivedRequest: Record<string, unknown> | undefined;
    const { invocation } = makeInvocation((request) => {
      receivedRequest = request;
    });

    invocation.request = {
      identity: {
        userId: 'user'
      },
      headers: {
        authorization: 'Bearer token'
      },
      query: {
        page: '2'
      }
    };

    const invoke = makeWsConnectionInvoker({
      request: {
        identity: {
          type: SchemaType.Object,
          properties: {
            userId: {
              type: SchemaType.String
            }
          }
        },
        headers: {
          type: SchemaType.Object,
          properties: {
            authorization: {
              type: SchemaType.String
            }
          }
        },
        query: {
          type: SchemaType.Object,
          properties: {
            page: {
              type: SchemaType.String
            }
          }
        }
      }
    });

    await invoke(invocation);

    deepEqual(receivedRequest?.identity, {
      userId: 'user'
    });
    deepEqual(receivedRequest?.headers, {
      authorization: 'Bearer token'
    });
    deepEqual(receivedRequest?.query, {
      page: '2'
    });
  });

  it('assert :: generates a trace ID for websocket messages', async () => {
    const { invocation } = makeInvocation(() => ({}));

    const traceId = 'incoming-trace-id';

    invocation.request = {
      headers: {
        'x-trace-id': traceId
      }
    };

    const invoke = makeWsMessageInvoker({ response: {} });

    await invoke(invocation);

    notEqual(Runtime.getTraceId(), traceId);
  });

  it('assert :: maps ws errors to json while the original type is available', async () => {
    const { invocation, phases } = makeInvocation(() => {
      throw new HttpNotFoundError('Missing.', { resource: 'ws' });
    });

    const invoke = makeWsMessageInvoker({ response: {} });

    equal(await invoke(invocation), JSON.stringify({ type: 'error', message: 'Missing.', context: { resource: 'ws' } }));

    deepEqual(phases, ['begin', 'ready', 'invoke', 'error', 'end']);
  });
});
