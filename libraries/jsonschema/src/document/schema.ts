import type { AnySchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';
import type { JsonSchemaOptions } from '../types/options';

import { createJsonSchemaContext } from '../types/context';
import { collectJsonSchemaReferences } from '../utils/references';
import { getAnyJsonSchema } from '../schema/any';

const JSON_SCHEMA_DIALECT = 'https://json-schema.org/draft/2020-12/schema';

export const getJsonSchema = (schema: AnySchema, options?: JsonSchemaOptions): JsonSchema => {
  const context = createJsonSchemaContext(options);

  collectJsonSchemaReferences(schema, context);

  const output = getAnyJsonSchema(schema, context);

  if (context.definitions.size > 0) {
    output.$defs = {};

    for (const identity of context.definitions) {
      output.$defs[identity] = getAnyJsonSchema(context.references[identity], context);
    }
  }

  return {
    $schema: JSON_SCHEMA_DIALECT,
    ...output
  };
};
