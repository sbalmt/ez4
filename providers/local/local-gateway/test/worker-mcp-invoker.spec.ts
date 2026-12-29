import { deepEqual, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { NamingStyle, SchemaType } from '@ez4/schema';

import { makeMcpToolInvoker } from '../src/worker/mcp/request';
import { makeInvocation } from './common/invocation';

describe('worker mcp invoker', () => {
  it('assert :: prepares and validates mcp tool requests', async () => {
    let receivedRequest: Record<string, unknown> | undefined;
    const { invocation } = makeInvocation((request) => {
      receivedRequest = request;
      return {
        content: [{ text: 'done' }],
        output: {
          resultValue: 2,
          ignored: true
        }
      };
    });

    invocation.request = {
      method: 'POST',
      path: '/mcp',
      body: '{"jsonrpc":"2.0"}',
      arguments: {
        value: 2
      },
      identity: {
        userId: 'user'
      }
    };

    const invoke = makeMcpToolInvoker({
      request: {
        arguments: {
          type: SchemaType.Object,
          properties: {
            value: {
              type: SchemaType.Number
            }
          }
        },
        identity: {
          type: SchemaType.Object,
          properties: {
            userId: {
              type: SchemaType.String
            }
          }
        }
      },
      response: {
        schema: {
          type: SchemaType.Object,
          properties: {
            resultValue: {
              type: SchemaType.Number
            }
          }
        }
      },
      preferences: {
        namingStyle: NamingStyle.SnakeCase
      }
    });

    const response = (await invoke(invocation)) as { structuredContent: object };

    deepEqual(receivedRequest?.arguments, { value: 2 });
    deepEqual(receivedRequest?.identity, { userId: 'user' });
    deepEqual(receivedRequest?.method, 'POST');
    deepEqual(receivedRequest?.path, '/mcp');
    deepEqual(receivedRequest?.data, '{"jsonrpc":"2.0"}');
    deepEqual(receivedRequest?.encoded, false);
    deepEqual(response.structuredContent, { result_value: 2 });
  });

  it('assert :: rejects invalid mcp tool arguments', async () => {
    const { invocation } = makeInvocation(() => ({
      content: [{ text: 'done' }]
    }));

    invocation.request = {
      arguments: { value: 'invalid' }
    };

    const invoke = makeMcpToolInvoker({
      request: {
        arguments: {
          type: SchemaType.Object,
          properties: {
            value: {
              type: SchemaType.Number
            }
          }
        }
      },
      response: {}
    });

    await rejects(invoke(invocation));
  });
});
