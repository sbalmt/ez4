/**
 * Parse a JSON-RPC request body.
 *
 * @param body Request body.
 * @returns Returns the parsed value or the parse error.
 */
export const parseJsonRpcRequestBody = (body?: string | Buffer) => {
  try {
    if (body) {
      return JSON.parse(body.toString());
    }

    throw new Error('Missing request body.');
  } catch (error) {
    if (error instanceof Error) {
      return error;
    }

    return new Error(String(error));
  }
};
