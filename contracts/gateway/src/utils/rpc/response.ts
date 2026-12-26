import { JsonRpcProtocol } from '../../runtime/rpc';

export type JsonRpcId = string | number | null;

export type JsonRpcError = {
  code: number;
  message: string;
  data?: unknown;
};

/**
 * Create a JSON-RPC success response.
 *
 * @param id Request identifier.
 * @param result Response result.
 * @returns Returns the JSON-RPC success response.
 */
export const getRpcSuccessResponse = (id: JsonRpcId | undefined, result: unknown) => {
  return {
    jsonrpc: JsonRpcProtocol.Version,
    id: id ?? null,
    result
  };
};

/**
 * Create a JSON-RPC error response.
 *
 * @param id Request identifier.
 * @param error Response error.
 * @returns Returns the JSON-RPC error response.
 */
export const getRpcErrorResponse = (id: JsonRpcId | undefined, error: JsonRpcError) => {
  return {
    jsonrpc: JsonRpcProtocol.Version,
    id: id ?? null,
    error
  };
};
