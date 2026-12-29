import type { Http } from '@ez4/gateway';

declare class EchoRequest implements Http.McpRequest {
  identity: {
    /**
     * Authenticated user name.
     */
    user: string;
  };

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
 * @title Echo Message
 * @description Return the provided text with the authenticated user name.
 */
export function echoHandler(request: Http.Incoming<EchoRequest>): EchoResponse {
  const { message } = request.arguments;

  const text = `${request.identity.user}: ${message}`;

  return {
    content: [
      {
        text
      }
    ],
    output: {
      message: text
    }
  };
}
