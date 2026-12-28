import type { Http } from '@ez4/gateway';

declare class TestResponse implements Http.McpResponse {
  content: [];
}

export declare class TestService extends Http.Service {
  routes: [
    Http.UseMcpRoute<{
      name: 'test';
      path: 'POST /mcp';
      tools: [
        Http.UseMcpTool<{
          handler: typeof toolHandler;
        }>
      ];
    }>
  ];
}

// Scalar request type is not allowed.
function toolHandler(_request: string): TestResponse {
  return {
    content: []
  };
}
