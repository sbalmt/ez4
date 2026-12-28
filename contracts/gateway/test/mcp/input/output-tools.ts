import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [
    Http.UseMcpRoute<{
      name: 'test';
      path: 'POST /mcp';
      permissions: ['mcp:tools'];
      tools: [
        /**
         * @title Add Resource
         * @description Add two numbers for the resource.
         */
        Http.UseMcpTool<{
          name: 'add';
          permissions: ['mcp:tools:add'];
          handler: typeof addHandler;
        }>,
        EchoTool
      ];
    }>
  ];
}

declare class AddRequest implements Http.McpRequest {
  arguments: {
    first: number;
    second: number;
  };
}

declare class EchoRequest implements Http.McpRequest {
  arguments: {
    message: string;
  };
}

declare class EchoTool implements Http.McpTool<EchoRequest> {
  handler: typeof echoHandler;
}

declare class TextResponse implements Http.McpResponse {
  content: [
    {
      text: string;
    }
  ];
}

/**
 * @summary Add Numbers
 * @description Add two numbers.
 */
function addHandler({ arguments: input }: Http.Incoming<AddRequest>): TextResponse {
  return {
    content: [
      {
        text: String(input.first + input.second)
      }
    ]
  };
}

/**
 * @summary Echo Message
 * @description Echo a message.
 */
function echoHandler({ arguments: input }: Http.Incoming<EchoRequest>): TextResponse {
  return {
    content: [
      {
        text: input.message
      }
    ]
  };
}
