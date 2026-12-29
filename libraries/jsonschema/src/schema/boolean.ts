import type { BooleanSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

import { getJsonSchemaLiteralDefinitions } from '../utils/definitions';
import { JsonSchemaType } from '../types/type';

export const getBooleanJsonSchema = (schema: BooleanSchema): JsonSchema => {
  const { definitions } = schema;

  return {
    type: JsonSchemaType.Boolean,
    ...getJsonSchemaLiteralDefinitions(definitions)
  };
};
