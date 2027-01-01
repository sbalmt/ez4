import type { EntryStates } from '@ez4/state';

import { deepEqual, equal } from 'node:assert/strict';
import { describe, it } from 'node:test';
import { pathToFileURL } from 'node:url';
import { join } from 'node:path';

import { createIntegrationFunction, IntegrationFunctionType } from '@ez4/aws-gateway';
import { ArchitectureType, RuntimeType } from '@ez4/project';
import { createLogGroup } from '@ez4/aws-logs';
import { createRole } from '@ez4/aws-identity';
import { SchemaType } from '@ez4/schema';

import { mockStepContext } from './common/context';
import { getRoleDocument } from './common/role';

describe('gateway http integration', { timeout: 60000 }, () => {
  it('assert :: bundles and runs an HTTP route', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-gateway-http-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-gateway-http-runtime-logs',
      retention: 1
    });

    const resource = createIntegrationFunction(state, role, logs, {
      functionName: 'ez4-test-gateway-http-runtime',
      projectName: 'ez4-test',
      projectPrefix: 'ez4',
      projectBranch: '',
      type: IntegrationFunctionType.HttpRequest,
      architecture: ArchitectureType.Arm,
      runtime: RuntimeType.Node24,
      variables: [],
      memory: 128,
      timeout: 5,
      workspacePath: process.cwd(),
      permissions: ['http:write'],
      handlers: [
        {
          sourceFile: join('test/files', 'http-handlers.ts'),
          functionName: 'request',
          dependencies: []
        }
      ],
      headersSchema: {
        type: SchemaType.Object,
        properties: {
          authorization: {
            type: SchemaType.String
          }
        }
      },
      parametersSchema: {
        type: SchemaType.Object,
        properties: {
          id: {
            type: SchemaType.String
          }
        }
      },
      querySchema: {
        type: SchemaType.Object,
        properties: {
          count: {
            type: SchemaType.Number
          }
        }
      },
      identitySchema: {
        type: SchemaType.Object,
        properties: {
          user: {
            type: SchemaType.String
          }
        }
      },
      bodySchema: {
        type: SchemaType.Object,
        properties: {
          message: {
            type: SchemaType.String
          }
        }
      },
      responseSchema: {
        type: SchemaType.Object,
        properties: {
          method: {
            type: SchemaType.String
          },
          path: {
            type: SchemaType.String
          },
          encoded: {
            type: SchemaType.Boolean
          },
          requestId: {
            type: SchemaType.String
          },
          traceId: {
            type: SchemaType.String
          },
          authorization: {
            type: SchemaType.String
          },
          parameter: {
            type: SchemaType.String
          },
          query: {
            type: SchemaType.Number
          },
          identity: {
            type: SchemaType.String
          },
          message: {
            type: SchemaType.String
          }
        }
      }
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { httpRequestEntrypoint } = await import(pathToFileURL(bundle).href);

    const requestEvent = {
      headers: {
        authorization: 'token'
      },
      pathParameters: {
        id: 'item-1'
      },
      queryStringParameters: {
        count: '2'
      },
      requestContext: {
        timeEpoch: Date.now(),
        http: {
          method: 'POST',
          path: '/items/item-1'
        },
        authorizer: {
          lambda: {
            identity: JSON.stringify({ user: 'user-1' }),
            permissions: JSON.stringify(['http:write']),
            traceId: 'cached-authorizer-trace'
          }
        }
      },
      isBase64Encoded: false,
      body: JSON.stringify({ message: 'hello' })
    };
    const requestContext = {
      invokedFunctionArn: 'arn:aws:lambda:http',
      awsRequestId: 'http-request-1',
      getRemainingTimeInMillis: () => 5000
    };
    const response = await httpRequestEntrypoint(requestEvent, requestContext);

    equal(response.statusCode, 200);
    equal(response.headers['x-handler'], 'http');

    const responseBody = JSON.parse(response.body);
    const { traceId, ...result } = responseBody;

    equal(typeof traceId, 'string');
    equal(traceId === 'cached-authorizer-trace', false);

    deepEqual(result, {
      method: 'POST',
      path: '/items/item-1',
      encoded: false,
      requestId: 'http-request-1',
      authorization: 'token',
      parameter: 'item-1',
      query: 2,
      identity: 'user-1',
      message: 'hello'
    });

    const repeatedResponse = await httpRequestEntrypoint(requestEvent, requestContext);
    const repeatedBody = JSON.parse(repeatedResponse.body);

    equal(repeatedResponse.statusCode, 200);
    equal(repeatedBody.traceId === traceId, false);

    const forbidden = await httpRequestEntrypoint(
      {
        headers: {
          authorization: 'token'
        },
        pathParameters: {
          id: 'item-1'
        },
        queryStringParameters: {
          count: '2'
        },
        requestContext: {
          timeEpoch: Date.now(),
          http: {
            method: 'POST',
            path: '/items/item-1'
          },
          authorizer: {
            lambda: {
              identity: JSON.stringify({ user: 'user-1' }),
              permissions: JSON.stringify([])
            }
          }
        },
        isBase64Encoded: false,
        body: JSON.stringify({
          message: 'hello'
        })
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:http',
        awsRequestId: 'http-request-2',
        getRemainingTimeInMillis: () => 5000
      }
    );

    equal(forbidden.statusCode, 403);
  });
});
