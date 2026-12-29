import type { Http } from '@ez4/gateway';

declare class TestRequest implements Http.McpRequest {
  arguments: {
    value: string;
  };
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

// Scalar response type is not allowed.
function toolHandler(_request: TestRequest): string {
  return 'invalid';
}
