import type { Http } from '@ez4/gateway';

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

declare class TestRequest implements Http.McpRequest {
  arguments: {
    value: number;
  };
}

declare class TestResponse implements Http.McpResponse {
  content: [
    {
      type: 'text';
      text: string;
    }
  ];

  structuredContent: {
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
        type: 'text',
        text: String(result)
      }
    ],
    structuredContent: {
      result
    }
  };
}
