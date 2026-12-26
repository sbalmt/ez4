import type { ArraySchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';
import type { JsonSchemaContext } from '../types/context';

import { isAnyNumber, isNotNullish } from '@ez4/utils';

import { JsonSchemaType } from '../types/type';
import { getAnyJsonSchema } from './any';

export const getArrayJsonSchema = (schema: ArraySchema, context: JsonSchemaContext): JsonSchema => {
  const { definitions } = schema;

  if (definitions?.encoded) {
    return {
      type: JsonSchemaType.String,
      contentEncoding: 'base64',
      ...getArrayJsonSchemaDefinitions(schema)
    };
  }

  return {
    type: JsonSchemaType.Array,
    items: getAnyJsonSchema(schema.element, context),
    ...getArrayJsonSchemaDefinitions(schema)
  };
};

export const getArrayJsonSchemaDefinitions = (schema: ArraySchema) => {
  const { default: defaultValue, minLength, maxLength } = schema.definitions ?? {};

  return {
    ...(isNotNullish(defaultValue) && { default: defaultValue }),
    ...(isAnyNumber(minLength) && { minItems: minLength }),
    ...(isAnyNumber(maxLength) && { maxItems: maxLength })
  };
};
