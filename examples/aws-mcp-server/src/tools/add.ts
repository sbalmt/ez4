import type { Http } from '@ez4/gateway';

declare class AddRequest implements Http.McpRequest {
  arguments: {
    /**
     * @description First number.
     */
    a: number;

    /**
     * @description Second number.
     */
    b: number;
  };
}

declare class AddResponse implements Http.McpResponse {
  content: [
    {
      type: 'text';
      text: string;
    }
  ];

  structuredContent: {
    /**
     * @description Sum of both numbers.
     */
    result: number;
  };
}

/**
 * @summary Add Numbers
 * @description Add two numbers.
 */
export function addHandler(request: AddRequest): AddResponse {
  const { a, b } = request.arguments;

  const result = a + b;

  return {
    content: [
      {
        type: 'text',
        text: `The result is: ${result}`
      }
    ],
    structuredContent: {
      result
    }
  };
}
