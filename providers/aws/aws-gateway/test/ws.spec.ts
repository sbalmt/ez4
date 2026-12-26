import type { IntegrationFunctionParameters } from '@ez4/aws-gateway';
import type { EntryStates } from '@ez4/state';

import { deepEqual, equal, ok } from 'node:assert/strict';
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

describe('gateway ws integration', { timeout: 60000 }, () => {
  it('assert :: bundles and runs ws connection routes', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-gateway-ws-connection-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-gateway-ws-connection-runtime-logs',
      retention: 1
    });

    const sourceFile = join('test/files', 'ws-handlers.ts');

    const base: Omit<IntegrationFunctionParameters, 'functionName' | 'handlers'> = {
      projectName: 'ez4-test',
      projectPrefix: 'ez4',
      projectBranch: '',
      type: IntegrationFunctionType.WsConnection,
      architecture: ArchitectureType.Arm,
      runtime: RuntimeType.Node24,
      variables: [],
      memory: 128,
      timeout: 5,
      workspacePath: process.cwd(),
      headersSchema: {
        type: SchemaType.Object,
        properties: {
          authorization: {
            type: SchemaType.String
          }
        }
      },
      querySchema: {
        type: SchemaType.Object,
        properties: {
          version: {
            type: SchemaType.String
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
      }
    };

    for (const handler of ['connect', 'disconnect']) {
      const resource = createIntegrationFunction(state, role, logs, {
        ...base,
        functionName: `ez4-test-gateway-ws-${handler}-runtime`,
        handlers: [
          {
            sourceFile,
            functionName: handler,
            dependencies: []
          }
        ]
      });

      const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

      const { wsConnectionEntrypoint } = await import(`${pathToFileURL(bundle).href}?handler=${handler}`);

      const response = await wsConnectionEntrypoint(
        {
          headers: {
            'x-trace-id': 'trace-1',
            authorization: 'token'
          },
          queryStringParameters: {
            version: '1'
          },
          requestContext: {
            requestTimeEpoch: Date.now(),
            connectionId: 'connection-1',
            authorizer: {
              identity: JSON.stringify({
                user: 'user-1'
              })
            }
          }
        },
        {
          invokedFunctionArn: 'arn:aws:lambda:ws-connection',
          awsRequestId: `${handler}-request-1`,
          getRemainingTimeInMillis: () => 5000
        }
      );

      equal(response.statusCode, 204);
    }
  });

  it('assert :: bundles and runs a ws message route', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-gateway-ws-message-runtime-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-gateway-ws-message-runtime-logs',
      retention: 1
    });

    const resource = createIntegrationFunction(state, role, logs, {
      functionName: 'ez4-test-gateway-ws-message-runtime',
      projectName: 'ez4-test',
      projectPrefix: 'ez4',
      projectBranch: '',
      type: IntegrationFunctionType.WsMessage,
      architecture: ArchitectureType.Arm,
      runtime: RuntimeType.Node24,
      variables: [],
      memory: 128,
      timeout: 5,
      workspacePath: process.cwd(),
      handlers: [
        {
          sourceFile: join('test/files', 'ws-handlers.ts'),
          functionName: 'message',
          dependencies: []
        }
      ],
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
          connectionId: {
            type: SchemaType.String
          },
          requestId: {
            type: SchemaType.String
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

    const { wsMessageEntrypoint } = await import(pathToFileURL(bundle).href);

    const response = await wsMessageEntrypoint(
      {
        requestContext: {
          requestTimeEpoch: Date.now(),
          connectionId: 'connection-1',
          authorizer: {
            identity: JSON.stringify({ user: 'user-1' })
          }
        },
        isBase64Encoded: false,
        body: JSON.stringify({
          message: 'hello'
        })
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:ws',
        awsRequestId: 'ws-request-1',
        getRemainingTimeInMillis: () => 5000
      }
    );

    equal(response.statusCode, 200);
    ok(response.body);

    deepEqual(JSON.parse(response.body), {
      connectionId: 'connection-1',
      requestId: 'ws-request-1',
      identity: 'user-1',
      message: 'hello'
    });
  });
});
