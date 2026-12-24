import type { AnySchema } from '@ez4/schema';
import type { JsonSchema, JsonSchemaOptions } from '../src/main';

import { deepEqual } from 'node:assert/strict';

import { getJsonSchema } from '../src/main';

export const JSON_SCHEMA_DIALECT = 'https://json-schema.org/draft/2020-12/schema';

export const assertJsonSchema = (schema: AnySchema, expected: JsonSchema, options?: JsonSchemaOptions) => {
  deepEqual(getJsonSchema(schema, options), {
    $schema: JSON_SCHEMA_DIALECT,
    ...expected
  });
};
