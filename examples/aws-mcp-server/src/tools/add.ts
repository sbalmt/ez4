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
      text: string;
    }
  ];

  output: {
    /**
     * @description Sum of both numbers.
     */
    result: number;
  };
}

/**
 * @summary Add Numbers
 * @description Add two numbers and return their sum.
 */
export function addHandler(request: AddRequest): AddResponse {
  const { a, b } = request.arguments;

  const result = a + b;

  return {
    content: [
      {
        text: `The result is: ${result}`
      }
    ],
    output: {
      result
    }
  };
}
