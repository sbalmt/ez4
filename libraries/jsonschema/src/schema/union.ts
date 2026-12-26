import type { UnionSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';
import type { JsonSchemaContext } from '../types/context';

import { getAnyJsonSchema } from './any';

export const getUnionJsonSchema = (schema: UnionSchema, context: JsonSchemaContext): JsonSchema => {
  return {
    anyOf: schema.elements.map((element) => getAnyJsonSchema(element, context))
  };
};
