import type { AnyObject } from '@ez4/utils';

import { isAnyObject, isAnyString, isObjectWith } from '@ez4/utils';
import { JsonRpcProtocol } from '../runtime/rpc';

export type JsonRpcId = string | number | null;

export type JsonRpcRequest = {
  jsonrpc: typeof JsonRpcProtocol.Version;
  id?: JsonRpcId;
  method: string;
  params?: AnyObject;
};

export type JsonRpcError = {
  code: number;
  message: string;
  data?: unknown;
};

export const isJsonRpcRequest = (value: unknown): value is JsonRpcRequest => {
  return (
    isAnyObject(value) &&
    isObjectWith(value, ['jsonrpc', 'method']) &&
    isAnyString(value.method) &&
    value.jsonrpc === JsonRpcProtocol.Version
  );
};

export const getRpcSuccessResponse = (id: JsonRpcId | undefined, result: unknown) => {
  return {
    jsonrpc: JsonRpcProtocol.Version,
    id: id ?? null,
    result
  };
};

export const getRpcErrorResponse = (id: JsonRpcId | undefined, error: JsonRpcError) => {
  return {
    jsonrpc: JsonRpcProtocol.Version,
    id: id ?? null,
    error
  };
};
