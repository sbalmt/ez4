import type { HttpService, McpTool } from '@ez4/gateway/library';
import type { EmulateServiceContext, ServeOptions } from '@ez4/project/library';
import type { MatchingMcpRoute } from '../src/utils/route';

import { deepEqual, equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { processMcpRequest } from '../src/handlers/mcp/request';

const service = {
  type: '@ez4/http',
  name: 'TestMcpService',
  displayName: 'Test MCP Service',
  labels: {
    title: 'Test MCP Service',
    description: 'Test MCP instructions.',
    instructions: 'Use the available MCP tools.'
  },
  context: {},
  file: 'test.ts',
  routes: [],
  services: {},
  variables: {}
} as HttpService;

const options = {
  workspacePath: process.cwd()
} as ServeOptions;

const context = {} as EmulateServiceContext;

const tool = {
  handler: {
    name: 'add',
    file: 'test.ts',
    position: [1, 1],
    labels: {
      title: 'Add',
      description: 'Adds a value.'
    },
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
    response: {
      schema: {
        type: SchemaType.Object,
        properties: {
          result: {
            type: SchemaType.Number
          }
        }
      }
    }
  }
} satisfies McpTool;

const makeRoute = (message: unknown, labels?: Record<string, string>) => {
  return {
    type: 'mcp',
    name: 'test',
    method: 'POST',
    path: '/mcp',
    headers: {},
    query: {},
    labels,
    body: Buffer.from(JSON.stringify(message)),
    tools: [tool]
  } as MatchingMcpRoute;
};

const getBody = (response: Awaited<ReturnType<typeof processMcpRequest>>) => {
  return JSON.parse(response.body?.toString() ?? '{}');
};

describe('local mcp request handler', () => {
  it('assert :: initializes the mcp protocol', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize'
      })
    );

    equal(response.status, 200);
    deepEqual(getBody(response).result, {
      protocolVersion: '2025-06-18',
      capabilities: {
        tools: {}
      },
      serverInfo: {
        name: 'test',
        title: 'Test MCP Service',
        description: 'Test MCP instructions.',
        version: 'unknown'
      },
      instructions: 'Use the available MCP tools.'
    });
  });

  it('assert :: uses route-specific mcp metadata', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute(
        {
          jsonrpc: '2.0',
          id: 2,
          method: 'initialize'
        },
        {
          title: 'Route MCP Server',
          description: 'Route MCP description.',
          instructions: 'Use the route-specific MCP tools.'
        }
      )
    );

    const result = getBody(response).result;

    equal(result.serverInfo.title, 'Route MCP Server');
    equal(result.serverInfo.description, 'Route MCP description.');
    equal(result.instructions, 'Use the route-specific MCP tools.');
  });

  it('assert :: propagates the incoming trace ID', async () => {
    const route = makeRoute({
      jsonrpc: '2.0',
      id: 3,
      method: 'initialize'
    });

    route.headers = {
      'x-trace-id': 'incoming-trace-id'
    };

    const response = await processMcpRequest(service, options, context, route);

    equal(response.headers?.['x-trace-id'], 'incoming-trace-id');
  });

  it('assert :: lists reflected tools as json schema', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 'tools',
        method: 'tools/list'
      })
    );

    const catalog = getBody(response).result.tools;

    equal(catalog[0].name, 'add');
    equal(catalog[0].title, 'Add');
    equal(catalog[0].description, 'Adds a value.');
    equal(catalog[0].inputSchema.type, 'object');
    equal(catalog[0].outputSchema.type, 'object');
  });

  it('assert :: filters tools by identity permissions', async () => {
    const route = makeRoute({
      jsonrpc: '2.0',
      id: 'tools',
      method: 'tools/list'
    });

    route.tools = [{ ...tool, permissions: ['tools:admin'] }];

    const denied = await processMcpRequest(service, options, context, route, ['tools:read']);

    const allowed = await processMcpRequest(service, options, context, route, ['tools:admin']);

    equal(getBody(denied).result.tools.length, 0);
    equal(getBody(allowed).result.tools.length, 1);
  });

  it('assert :: rejects calls missing tool permissions', async () => {
    const route = makeRoute({
      jsonrpc: '2.0',
      id: 'call',
      method: 'tools/call',
      params: {
        name: 'add',
        arguments: {
          value: 1
        }
      }
    });

    route.tools = [{ ...tool, permissions: ['tools:add'] }];

    const response = await processMcpRequest(service, options, context, route, ['tools:read']);

    equal(getBody(response).error.code, -32602);
  });

  it('assert :: acknowledges notifications without a json-rpc body', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        method: 'notifications/initialized'
      })
    );

    equal(response.status, 202);
    equal(response.body, undefined);
  });

  it('assert :: responds to ping', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 'ping',
        method: 'ping'
      })
    );

    deepEqual(getBody(response).result, {});
  });

  it('assert :: rejects unknown methods as json-rpc errors', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 4,
        method: 'unknown'
      })
    );

    equal(getBody(response).error.code, -32601);
  });

  it('assert :: rejects unknown tools as invalid params', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 9,
        method: 'tools/call',
        params: {
          name: 'unknown'
        }
      })
    );

    deepEqual(getBody(response).error, {
      code: -32602,
      message: 'Unknown tool: unknown'
    });
  });

  it('assert :: validates tool call params', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 10,
        method: 'tools/call',
        params: {
          name: 42
        }
      })
    );

    deepEqual(getBody(response).error, {
      code: -32602,
      message: 'Malformed tool call params.',
      data: {
        details: [
          {
            code: 'ExpectedStringTypeError',
            message: 'Type string for [$params.name] is expected.',
            path: '$params.name',
            input: 42,
            expected: {
              type: 'string'
            }
          }
        ]
      }
    });
  });

  it('assert :: maps malformed json to parse errors', async () => {
    const route = makeRoute({});

    route.body = Buffer.from('{invalid');

    const response = await processMcpRequest(service, options, context, route);

    equal(getBody(response).error.code, -32700);
  });

  it('assert :: rejects invalid json-rpc requests', async () => {
    const response = await processMcpRequest(
      service,
      options,
      context,
      makeRoute({
        jsonrpc: '2.0',
        id: 6,
        params: {}
      })
    );

    deepEqual(getBody(response).error, {
      code: -32600,
      message: 'Invalid Request'
    });
  });
});
