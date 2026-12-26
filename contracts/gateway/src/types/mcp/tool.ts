import type { AnySchema, ObjectSchema, UnionSchema } from '@ez4/schema';

/**
 * Reflected MCP tool metadata.
 */
export type McpToolDefinition = {
  name: string;
  title?: string;
  description?: string;
  arguments: AnySchema;
  identity?: ObjectSchema | UnionSchema;
  output?: AnySchema;
};
