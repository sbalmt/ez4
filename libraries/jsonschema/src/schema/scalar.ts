import type { ScalarSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';

import { SchemaType } from '@ez4/schema';

import { getBooleanJsonSchema } from './boolean';
import { getNumberJsonSchema } from './number';
import { getStringJsonSchema } from './string';

export const getScalarJsonSchema = (schema: ScalarSchema): JsonSchema => {
  switch (schema.type) {
    case SchemaType.Boolean:
      return getBooleanJsonSchema(schema);

    case SchemaType.Number:
      return getNumberJsonSchema(schema);

    case SchemaType.String:
      return getStringJsonSchema(schema);
  }
};
