import type { Object } from '@ez4/schema';
import type { Http } from '@ez4/gateway';
import type { JsonRpcError, JsonRpcId } from './protocol';

import { callTool } from './tools/service';
import { reply } from './protocol';
import { tools } from './tools/catalog';

const PROTOCOL_VERSION = '2025-06-18';

declare class McpRequest implements Http.Request {
  body: {
    jsonrpc: '2.0';
    id?: JsonRpcId;
    method: string;
    params?: Object.Extends<{
      name?: string;
      arguments?: Object.Any;
    }>;
  };
}

declare class McpResponse implements Http.Response {
  status: 200 | 202;

  body?: Object.Extends<{
    jsonrpc: '2.0';
    id: JsonRpcId;
    result?: Object.Any;
    error?: JsonRpcError;
  }>;
}

/**
 * Handle stateless MCP requests over HTTP.
 */
export function mcpHandler(request: Http.Incoming<McpRequest>): McpResponse {
  const message = request.body;

  if (message.id === undefined) {
    return {
      status: 202
    };
  }

  switch (message.method) {
    case 'initialize':
      return reply(message.id, undefined, {
        protocolVersion: PROTOCOL_VERSION,
        capabilities: {
          tools: {}
        },
        serverInfo: {
          name: 'aws-mcp-server',
          version: '0.0.0'
        },
        instructions: 'Use the add tool for arithmetic or the echo tool for repeating a message.'
      });

    case 'ping':
      return reply(message.id, undefined, {});

    case 'tools/list':
      return reply(message.id, undefined, { tools });

    case 'tools/call':
      return callTool(message.id, message.params);

    default:
      return reply(message.id, {
        code: -32601,
        message: 'Method not found'
      });
  }
}
