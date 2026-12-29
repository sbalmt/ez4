import type { EnumSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

import { isNotNullish } from '@ez4/utils';

export const getEnumJsonSchema = (schema: EnumSchema): JsonSchema => {
  const { definitions } = schema;

  return {
    enum: schema.options.map(({ value }) => value),
    ...(isNotNullish(definitions?.default) && { default: definitions.default })
  };
};
