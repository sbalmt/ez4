import type { AnyObject } from '@ez4/utils';

import { isAnyObject, isAnyString, isObjectWith } from '@ez4/utils';
import { JsonRpcProtocol } from '../../runtime/rpc';
import type { JsonRpcId } from './response';

export type JsonRpcRequest = {
  jsonrpc: typeof JsonRpcProtocol.Version;
  id?: JsonRpcId;
  method: string;
  params?: AnyObject;
};

/**
 * Check whether a value is a valid JSON-RPC request.
 *
 * @param value Value to check.
 * @returns Returns `true` when the value is a valid JSON-RPC request.
 */
export const isJsonRpcRequest = (value: unknown): value is JsonRpcRequest => {
  return (
    isAnyObject(value) &&
    isObjectWith(value, ['jsonrpc', 'method']) &&
    isAnyString(value.method) &&
    value.jsonrpc === JsonRpcProtocol.Version
  );
};
