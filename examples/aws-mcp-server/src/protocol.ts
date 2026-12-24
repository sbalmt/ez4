import type { Object } from '@ez4/schema';

export type JsonRpcId = string | number | null;

export type JsonRpcError = {
  code: number;
  message: string;
  data?: unknown;
};

export const reply = (id: JsonRpcId | undefined, error?: JsonRpcError, result?: Object.Any) => {
  return {
    status: 200 as const,
    body: {
      jsonrpc: '2.0' as const,
      id: id ?? null,
      ...(error ? { error } : { result })
    }
  };
};
