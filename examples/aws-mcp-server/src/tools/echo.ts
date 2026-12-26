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
      text: string;
    }
  ];

  output: {
    /**
     * @description Echoed message.
     */
    message: string;
  };
}

/**
 * @summary Echo Message
 * @description Return the provided text unchanged.
 */
export function echoHandler(request: EchoRequest): EchoResponse {
  const { message } = request.arguments;

  return {
    content: [
      {
        text: message
      }
    ],
    output: {
      message
    }
  };
}
