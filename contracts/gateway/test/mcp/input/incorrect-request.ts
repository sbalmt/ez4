import type { Http } from '@ez4/gateway';

// Missing Http.McpRequest inheritance.
interface TestRequest {
  arguments: {
    value: string;
  };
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
