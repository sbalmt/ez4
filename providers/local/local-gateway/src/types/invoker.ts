import type { AnyObject } from '@ez4/utils';

export type InvokerIncoming = {
  preferences?: Record<string, unknown>;
  parameters?: Record<string, string>;
  headers?: Record<string, string>;
  query?: Record<string, string>;
  body?: Buffer | string;
  arguments?: unknown;
  connectionId?: string;
  identity?: AnyObject;
  method?: string;
  path?: string;
};
