import type { Http } from '@ez4/gateway';

declare class EchoRequest implements Http.McpRequest {
  arguments: {
    /**
     * @description Message to echo.
     */
    message: string;
  };
}

declare class EchoResponse implements Http.McpResponse {
  content: [
    {
      type: 'text';
      text: string;
    }
  ];

  structuredContent: {
    /**
     * @description Echoed message.
     */
    message: string;
  };
}

/**
 * @summary Echo Message
 * @description Echo a message back to the client.
 */
export function echoHandler(request: EchoRequest): EchoResponse {
  const { message } = request.arguments;

  return {
    content: [
      {
        type: 'text',
        text: message
      }
    ],
    structuredContent: {
      message
    }
  };
}
