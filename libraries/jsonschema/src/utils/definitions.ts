import type { JsonSchema, JsonSchemaLiteralDefinitions } from '../types/jsonschema';

import { isNotNullish } from '@ez4/utils';

export const getJsonSchemaLiteralDefinitions = (definitions?: JsonSchemaLiteralDefinitions): Partial<JsonSchema> => {
  const { default: defaultValue, value } = definitions ?? {};

  return {
    ...(isNotNullish(defaultValue) && { default: defaultValue }),
    ...(isNotNullish(value) && { const: value })
  };
};
