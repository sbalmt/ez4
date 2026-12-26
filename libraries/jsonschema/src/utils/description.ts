import type { AnySchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

import { SchemaType } from '@ez4/schema';

export const withJsonSchemaDescription = (output: JsonSchema, schema: AnySchema): JsonSchema => {
  const { type } = schema;

  if (type !== SchemaType.Reference) {
    const description = schema.description;

    return {
      ...output,
      ...(description && { description })
    };
  }

  return output;
};

export const withoutJsonSchemaDescription = (schema: JsonSchema): JsonSchema => {
  const { description: _description, ...output } = schema;

  return output;
};
