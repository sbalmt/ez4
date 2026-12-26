import type { AnySchema } from '@ez4/schema';
import type { JsonSchemaContext } from '../types/context';
import type { JsonSchema } from '../types/jsonschema';

import { SchemaType } from '@ez4/schema';

import { JsonSchemaType } from '../types/type';
import { createJsonSchemaContext } from '../types/context';
import { withJsonSchemaDescription, withoutJsonSchemaDescription } from '../utils/description';
import { getReferenceJsonSchema } from './reference';
import { getScalarJsonSchema } from './scalar';
import { getObjectJsonSchema } from './object';
import { getUnionJsonSchema } from './union';
import { getArrayJsonSchema } from './array';
import { getTupleJsonSchema } from './tuple';
import { getEnumJsonSchema } from './enum';

export const getAnyJsonSchema = (schema: AnySchema, context = createJsonSchemaContext()): JsonSchema => {
  const output = withJsonSchemaDescription(getAnyJsonSchemaValue(schema, context), schema);

  if (!schema.nullable) {
    return output;
  }

  return {
    ...(output.description && { description: output.description }),
    anyOf: [withoutJsonSchemaDescription(output), { type: JsonSchemaType.Null }]
  };
};

const getAnyJsonSchemaValue = (schema: AnySchema, context: JsonSchemaContext): JsonSchema => {
  switch (schema.type) {
    case SchemaType.Boolean:
    case SchemaType.Number:
    case SchemaType.String:
      return getScalarJsonSchema(schema);

    case SchemaType.Object:
      return getObjectJsonSchema(schema, context);

    case SchemaType.Reference:
      return getReferenceJsonSchema(schema);

    case SchemaType.Union:
      return getUnionJsonSchema(schema, context);

    case SchemaType.Array:
      return getArrayJsonSchema(schema, context);

    case SchemaType.Tuple:
      return getTupleJsonSchema(schema, context);

    case SchemaType.Enum:
      return getEnumJsonSchema(schema);
  }
};
