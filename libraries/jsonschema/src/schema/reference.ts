import type { ReferenceSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

export const getReferenceJsonSchema = (schema: ReferenceSchema): JsonSchema => {
  return {
    $ref: `#/$defs/${schema.identity}`
  };
};
