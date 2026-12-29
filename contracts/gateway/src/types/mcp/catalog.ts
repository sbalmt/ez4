import type { AnyObject } from '@ez4/utils';

export type McpToolCatalog = {
  name: string;
  title?: string;
  description?: string;
  inputSchema: AnyObject;
  outputSchema?: AnyObject;
};
