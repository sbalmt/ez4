import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  // @ts-expect-error MCP errors must be a tuple of error classes.
  routes: [
    // @ts-expect-error MCP errors must be a tuple of error classes.
    Http.UseMcpRoute<{
      name: 'test';
      path: 'POST /mcp';
      mcpErrors: string;
      tools: [];
    }>
  ];
}
