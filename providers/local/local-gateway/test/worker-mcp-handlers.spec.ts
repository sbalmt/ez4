import type { EmulateServiceContext, ServeOptions } from '@ez4/project/library';
import type { HttpService } from '@ez4/gateway/library';
import type { ServerInstance } from '@ez4/server';
import type { AnyObject } from '@ez4/utils';

import { deepEqual, equal } from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import { startServer } from '@ez4/server';
import { SchemaType } from '@ez4/schema';

import { registerHttpLocalService } from '../src/provider/http/local';

const handler = (name: string, extra?: AnyObject) => ({
  file: 'test/files/mcp-handlers.ts',
  position: [1, 1],
  name,
  ...extra
});

const serveOptions: ServeOptions = {
  prefix: 'ez4',
  branchName: 'test',
  projectName: 'local-gateway',
  workspacePath: process.cwd(),
  serviceAddress: 'localhost:3734',
  localOptions: {},
  testOptions: {},
  variables: {}
};

const context = {
  makeDescriptors: () => ({}),
  makeReferences: () => ({}),
  makeService: async () => undefined
} as unknown as EmulateServiceContext;

const tool = (name: string) => ({
  name,
  handler: handler(`mcp${name}`, {
    request: {
      arguments: {
        type: SchemaType.Object,
        properties: {
          message: {
            type: SchemaType.String
          }
        }
      }
    },
    response: {
      schema: {
        type: SchemaType.Object,
        properties: {
          message: {
            type: SchemaType.String
          }
        }
      }
    }
  })
});

const service = {
  name: 'McpHttp',
  variables: {},
  services: {},
  routes: [
    {
      name: 'main',
      path: 'POST /mcp',
      tools: [
        tool('Echo'),
        tool('Error'),
        tool('ProtocolError'),
        tool('CustomError'),
        tool('HttpError'),
        tool('NonError'),
        tool('UnexpectedError'),
        tool('Structured')
      ],
      mcpErrors: ['CustomError']
    },
    {
      name: 'disabled',
      path: 'POST /disabled',
      disabled: true,
      tools: [tool('Echo')]
    },
    {
      name: 'authorizer-error',
      path: 'POST /authorizer-error',
      authorizer: handler('mcpHttpErrorAuthorizer'),
      tools: [tool('Echo')]
    },
    {
      name: 'authorized',
      path: 'POST /authorized',
      permissions: ['mcp:tools'],
      authorizer: handler('mcpAuthorizer', {
        request: {
          headers: {
            type: SchemaType.Object,
            properties: {
              authorization: {
                type: SchemaType.String
              }
            }
          }
        }
      }),
      tools: [
        {
          ...tool('Identity'),
          permissions: ['mcp:identity'],
          handler: handler('mcpIdentity', {
            request: {
              identity: {
                type: SchemaType.Object,
                properties: {
                  user: {
                    type: SchemaType.String
                  }
                }
              },
              arguments: {
                type: SchemaType.Object,
                properties: {
                  message: {
                    type: SchemaType.String
                  }
                }
              }
            },
            response: {
              schema: {
                type: SchemaType.Object,
                properties: {
                  message: {
                    type: SchemaType.String
                  }
                }
              }
            }
          })
        }
      ]
    },
    {
      name: 'forbidden',
      path: 'POST /forbidden',
      permissions: ['mcp:admin'],
      authorizer: handler('mcpAuthorizer', {
        request: {
          headers: {
            type: SchemaType.Object,
            properties: {
              authorization: {
                type: SchemaType.String
              }
            }
          }
        }
      }),
      tools: [tool('Echo')]
    }
  ]
} as unknown as HttpService;

const emulator = registerHttpLocalService(service, serveOptions, context);
const BASE_URL = `http://127.0.0.1:3749/${emulator.identifier}`;

describe('worker mcp gateway handlers', () => {
  let server: ServerInstance;

  before(async () => {
    await emulator.bootstrapHandler!();
    server = await startServer({
      name: 'test-local-gateway-mcp',
      host: '127.0.0.1',
      port: 3749
    });
  });

  after(async () => {
    await server.close();
    await emulator.shutdownHandler!();
  });

  it('assert :: invokes an mcp tool through the local provider', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'Echo',
          arguments: {
            message: 'hello'
          }
        }
      })
    });

    equal(response.status, 200);

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 1,
      result: {
        content: [{ type: 'text', text: 'hello' }],
        structuredContent: {
          message: 'hello'
        }
      }
    });
  });

  it('assert :: does not register disabled mcp routes', async () => {
    const response = await fetch(BASE_URL + '/disabled', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'ping'
      })
    });

    equal(response.status, 404);
  });

  it('assert :: invokes mcp tools with the authorizer identity', async () => {
    const response = await fetch(BASE_URL + '/authorized', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'user-1'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 7,
        method: 'tools/call',
        params: {
          name: 'Identity',
          arguments: {
            message: 'hello'
          }
        }
      })
    });

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 7,
      result: {
        content: [{ type: 'text', text: 'user-1:hello' }],
        structuredContent: {
          message: 'user-1:hello'
        }
      }
    });
  });

  it('assert :: denies routes without required permissions', async () => {
    const response = await fetch(BASE_URL + '/forbidden', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: 'user-1'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/list'
      })
    });

    equal(response.status, 403);
  });

  it('assert :: maps http errors from mcp authorizers', async () => {
    const traceId = 'mcp-authorizer-error-trace';

    const response = await fetch(BASE_URL + '/authorizer-error', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-trace-id': traceId
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 11,
        method: 'tools/list'
      })
    });

    equal(response.headers.get('x-trace-id'), null);
    equal(response.status, 404);

    deepEqual(await response.json(), {
      type: 'error',
      message: 'MCP authorizer resource not found.',
      context: {
        resource: 'mcp-authorizer'
      }
    });
  });

  it('assert :: maps thrown tool errors to mcp tool results', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/call',
        params: {
          name: 'Error',
          arguments: {
            message: 'hello'
          }
        }
      })
    });

    it('assert :: exposes mapped internal tool errors', async () => {
      const response = await fetch(BASE_URL + '/mcp', {
        method: 'POST',
        headers: {
          'content-type': 'application/json'
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          id: 8,
          method: 'tools/call',
          params: {
            name: 'CustomError',
            arguments: {
              message: 'test'
            }
          }
        })
      });

      deepEqual(await response.json(), {
        jsonrpc: '2.0',
        id: 8,
        result: {
          isError: true,
          content: [
            {
              type: 'text',
              text: 'Mapped MCP failure.'
            }
          ]
        }
      });
    });

    equal(response.status, 200);

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 2,
      result: {
        content: [{ type: 'text', text: 'MCP tool failed.' }],
        isError: true
      }
    });
  });

  it('assert :: sanitizes unexpected mcp tool errors', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 5,
        method: 'tools/call',
        params: {
          name: 'UnexpectedError',
          arguments: {
            message: 'hello'
          }
        }
      })
    });

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 5,
      result: {
        content: [{ type: 'text', text: 'Tool execution failed.' }],
        isError: true
      }
    });
  });

  it('assert :: preserves http errors from mcp tools', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 9,
        method: 'tools/call',
        params: {
          name: 'HttpError',
          arguments: {
            message: 'test'
          }
        }
      })
    });

    equal(response.status, 404);

    deepEqual(await response.json(), {
      type: 'error',
      message: 'MCP resource not found.',
      context: {
        resource: 'test'
      }
    });
  });

  it('assert :: sanitizes non-error mcp tool values', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: {
          name: 'NonError',
          arguments: {
            message: 'test'
          }
        }
      })
    });

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 10,
      result: {
        content: [{ type: 'text', text: 'Tool execution failed.' }],
        isError: true
      }
    });
  });

  it('assert :: supports structured-only mcp tool responses', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 6,
        method: 'tools/call',
        params: {
          name: 'Structured',
          arguments: {
            message: 'hello'
          }
        }
      })
    });

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 6,
      result: {
        content: [],
        structuredContent: {
          message: 'structured'
        }
      }
    });
  });

  it('assert :: maps mcp argument validation to protocol errors', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: {
          name: 'Echo',
          arguments: {
            message: 42
          }
        }
      })
    });

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 3,
      error: {
        code: -32602,
        message: 'Malformed tool arguments.',
        data: {
          details: [
            {
              code: 'ExpectedStringTypeError',
              message: 'Type string for [$arguments.message] is expected.',
              path: '$arguments.message',
              input: 42,
              expected: {
                type: SchemaType.String
              }
            }
          ]
        }
      }
    });
  });

  it('assert :: preserves explicit mcp protocol errors across the worker', async () => {
    const response = await fetch(BASE_URL + '/mcp', {
      method: 'POST',
      headers: {
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 4,
        method: 'tools/call',
        params: {
          name: 'ProtocolError',
          arguments: {
            message: 'hello'
          }
        }
      })
    });

    deepEqual(await response.json(), {
      jsonrpc: '2.0',
      id: 4,
      error: {
        code: -32602,
        message: 'Invalid MCP arguments.',
        data: {
          tool: 'protocol'
        }
      }
    });
  });
});
