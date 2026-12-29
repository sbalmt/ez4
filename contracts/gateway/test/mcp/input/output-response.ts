import type { Http } from '@ez4/gateway';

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

declare class TestRequest implements Http.McpRequest {
  arguments: {
    value: number;
  };
}

declare class TestResponse implements Http.McpResponse {
  content: [
    {
      text: string;
    }
  ];

  output: {
    /**
     * @description Doubled value.
     */
    result: number;
  };
}

function toolHandler({ arguments: input }: TestRequest): TestResponse {
  const result = input.value * 2;

  return {
    content: [
      {
        text: String(result)
      }
    ],
    output: {
      result
    }
  };
}
