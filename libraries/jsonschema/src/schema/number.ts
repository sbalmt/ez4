import type { NumberSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

import { isAnyNumber } from '@ez4/utils';

import { getJsonSchemaLiteralDefinitions } from '../utils/definitions';
import { JsonSchemaType } from '../types/type';

export const getNumberJsonSchema = (schema: NumberSchema): JsonSchema => {
  const { format, definitions = {} } = schema;
  const { minValue, maxValue } = definitions;

  return {
    type: format === 'integer' ? JsonSchemaType.Integer : JsonSchemaType.Number,
    ...(isAnyNumber(minValue) && { minimum: minValue }),
    ...(isAnyNumber(maxValue) && { maximum: maxValue }),
    ...getJsonSchemaLiteralDefinitions(definitions)
  };
};
