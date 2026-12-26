import type { AnyObject } from '@ez4/utils';
import type { McpTextContent } from './content';

export type McpToolResult = {
  content: McpTextContent[];
  structuredContent?: AnyObject;
  isError?: boolean;
};
