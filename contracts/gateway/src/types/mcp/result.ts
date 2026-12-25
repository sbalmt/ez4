import type { AnyObject } from '@ez4/utils';

export type McpToolResult = {
  structuredContent?: AnyObject;
  content: {
    type: 'text';
    text: string;
  }[];
};
