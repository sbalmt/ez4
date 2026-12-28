import type { Http } from '@ez4/gateway';

declare class TestRequest implements Http.McpRequest {
  // @ts-expect-error MCP arguments must be a JSON object.
  arguments: string;
}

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

function toolHandler(_request: TestRequest): TestResponse {
  return {
    content: []
  };
}
