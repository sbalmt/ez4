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

describe('gateway mcp integration', { timeout: 60000 }, () => {
  it('assert :: bundles and runs an MCP route', async () => {
    const state: EntryStates = {};

    const role = createRole(state, [], {
      roleName: 'ez4-test-gateway-mcp-role',
      roleDocument: getRoleDocument()
    });

    const logs = createLogGroup(state, {
      groupName: 'ez4-test-gateway-mcp-logs',
      retention: 1
    });

    const sourceFile = join('test/files', 'mcp-handlers.ts');

    const resource = createIntegrationFunction(state, role, logs, {
      functionName: 'ez4-test-gateway-mcp',
      projectName: 'ez4-test',
      projectPrefix: 'ez4',
      projectBranch: '',
      type: IntegrationFunctionType.McpRequest,
      architecture: ArchitectureType.Arm,
      runtime: RuntimeType.Node24,
      variables: [],
      memory: 128,
      timeout: 5,
      permissions: ['mcp:tools'],
      workspacePath: process.cwd(),
      handlers: [
        {
          sourceFile,
          functionName: 'add',
          dependencies: []
        },
        {
          sourceFile,
          functionName: 'echo',
          dependencies: []
        },
        {
          sourceFile,
          functionName: 'error',
          dependencies: []
        },
        {
          sourceFile,
          functionName: 'mcpCustomError',
          dependencies: []
        }
      ],
      mcpInfo: {
        name: 'Test MCP',
        description: 'MCP deployment test'
      },
      mcpErrors: ['CustomError'],
      mcpTools: [
        {
          name: 'add',
          permissions: ['tools:add'],
          title: 'Add',
          arguments: {
            type: SchemaType.Object,
            properties: {
              a: {
                type: SchemaType.Number
              },
              b: {
                type: SchemaType.Number
              }
            }
          },
          output: {
            type: SchemaType.Object,
            properties: {
              result: {
                type: SchemaType.Number
              }
            }
          }
        },
        {
          name: 'echo',
          title: 'Echo',
          arguments: {
            type: SchemaType.Object,
            properties: {
              message: {
                type: SchemaType.String
              }
            }
          },
          output: {
            type: SchemaType.Object,
            properties: {
              message: {
                type: SchemaType.String
              },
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
              }
            }
          }
        },
        {
          name: 'error',
          permissions: ['mcp:admin'],
          title: 'Error',
          arguments: {
            type: SchemaType.Object,
            properties: {
              reason: {
                type: SchemaType.String
              }
            }
          }
        },
        {
          name: 'customError',
          permissions: ['mcp:admin'],
          arguments: {
            type: SchemaType.Object,
            properties: {
              message: {
                type: SchemaType.String
              }
            }
          }
        }
      ]
    });

    const [bundle] = await resource.parameters.getFunctionBundle(mockStepContext());

    const { mcpRequestEntrypoint } = await import(pathToFileURL(bundle).href);

    const invoke = async (id: number, method: string, params?: unknown, permissions = ['mcp:tools', 'tools:add', 'mcp:admin']) => {
      const response = await mcpRequestEntrypoint(
        {
          headers: {},
          isBase64Encoded: false,
          requestContext: {
            timeEpoch: Date.now(),
            authorizer: {
              lambda: {
                permissions: JSON.stringify(permissions),
                traceId: 'cached-authorizer-trace',
                identity: JSON.stringify({
                  user: 'test-user'
                })
              }
            },
            http: {
              method: 'POST',
              path: '/mcp'
            }
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            id,
            method,
            params
          })
        },
        {
          invokedFunctionArn: 'arn:aws:lambda:test',
          awsRequestId: `request-${id}`,
          getRemainingTimeInMillis: () => 5000
        }
      );

      equal(response.statusCode, 200);

      return JSON.parse(response.body);
    };

    const initialized = await invoke(1, 'initialize');

    equal(initialized.result.serverInfo.name, 'Test MCP');
    deepEqual(initialized.result.capabilities, {
      tools: {}
    });

    const catalog = await invoke(2, 'tools/list');

    deepEqual(
      catalog.result.tools.map(({ name }: { name: string }) => name),
      ['add', 'echo', 'error', 'customError']
    );

    const restrictedCatalog = await invoke(21, 'tools/list', undefined, ['mcp:tools']);

    deepEqual(
      restrictedCatalog.result.tools.map(({ name }: { name: string }) => name),
      ['echo']
    );

    const denied = await invoke(
      22,
      'tools/call',
      {
        name: 'add',
        arguments: {
          a: 1,
          b: 2
        }
      },
      ['mcp:tools']
    );

    equal(denied.error.code, -32602);

    const forbiddenEvent = await mcpRequestEntrypoint(
      {
        headers: {},
        isBase64Encoded: false,
        requestContext: {
          timeEpoch: Date.now(),
          authorizer: {
            lambda: {
              permissions: JSON.stringify([]),
              identity: JSON.stringify({
                user: 'test-user'
              })
            }
          },
          http: {
            method: 'POST',
            path: '/mcp'
          }
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 23,
          method: 'ping'
        })
      },
      {
        invokedFunctionArn: 'arn:aws:lambda:test',
        awsRequestId: 'request-23',
        getRemainingTimeInMillis: () => 5000
      }
    );

    equal(forbiddenEvent.statusCode, 403);

    const mapped = await invoke(24, 'tools/call', {
      name: 'customError',
      arguments: {
        message: 'test'
      }
    });

    deepEqual(mapped.result, {
      isError: true,
      content: [
        {
          type: 'text',
          text: 'Mapped MCP failure.'
        }
      ]
    });

    const added = await invoke(3, 'tools/call', {
      name: 'add',
      arguments: {
        a: 10,
        b: 32
      }
    });

    deepEqual(added.result, {
      content: [
        {
          type: 'text',
          text: '42'
        }
      ],
      structuredContent: {
        result: 42
      }
    });

    const echoed = await invoke(4, 'tools/call', {
      name: 'echo',
      arguments: {
        message: 'hello'
      }
    });

    const traceId = echoed.result.structuredContent.traceId;

    equal(typeof traceId, 'string');
    equal(traceId === 'cached-authorizer-trace', false);
    delete echoed.result.structuredContent.traceId;

    deepEqual(echoed.result, {
      content: [
        {
          type: 'text',
          text: 'hello'
        }
      ],
      structuredContent: {
        requestId: 'request-4',
        method: 'POST',
        path: '/mcp',
        encoded: false,
        message: 'hello'
      }
    });

    const echoedAgain = await invoke(6, 'tools/call', {
      name: 'echo',
      arguments: {
        message: 'hello again'
      }
    });

    equal(echoedAgain.result.structuredContent.traceId === traceId, false);

    const failed = await invoke(5, 'tools/call', {
      name: 'error',
      arguments: {
        reason: 'expected failure'
      }
    });

    deepEqual(failed.result, {
      isError: true,
      content: [
        {
          type: 'text',
          text: 'expected failure'
        }
      ]
    });
  });
});
