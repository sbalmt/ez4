import type { Http } from '@ez4/gateway';

declare class TestRequest implements Http.McpRequest {
  arguments: {
    value: string;
  };
}

declare class TestResponse implements Http.McpResponse {
  content: [];
  // @ts-expect-error MCP structured content must be a JSON object.
  structuredContent: string;
}

export declare class TestService extends Http.Service {
  routes: [
    Http.UseMcpRoute<{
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
    content: [],
    structuredContent: 'invalid'
  };
}
