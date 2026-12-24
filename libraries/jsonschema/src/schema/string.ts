import type { StringSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

import { isAnyNumber, isAnyString } from '@ez4/utils';

import { getJsonSchemaLiteralDefinitions } from '../utils/definitions';
import { JsonSchemaType } from '../types/type';

export const getStringJsonSchema = (schema: StringSchema): JsonSchema => {
  const { format, definitions = {} } = schema;
  const { minLength, maxLength, pattern } = definitions;

  return {
    type: JsonSchemaType.String,
    ...(format && { format }),
    ...getJsonSchemaLiteralDefinitions(definitions),
    ...(isAnyNumber(minLength) && { minLength }),
    ...(isAnyNumber(maxLength) && { maxLength }),
    ...(isAnyString(pattern) && { pattern })
  };
};
