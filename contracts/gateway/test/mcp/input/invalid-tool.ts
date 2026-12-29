import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [
    Http.UseMcpRoute<{
      name: 'test';
      path: 'POST /mcp';
      tools: [
        // @ts-expect-error MCP tool handler is required.
        Http.UseMcpTool<{
          name: 'invalid';
        }>
      ];
    }>
  ];
}
