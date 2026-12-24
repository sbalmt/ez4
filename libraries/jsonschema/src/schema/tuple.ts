import type { TupleSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';
import type { JsonSchemaContext } from '../types/context';

import { isNotNullish } from '@ez4/utils';

import { JsonSchemaType } from '../types/type';
import { getAnyJsonSchema } from './any';

export const getTupleJsonSchema = (schema: TupleSchema, context: JsonSchemaContext): JsonSchema => {
  const { elements, definitions = {} } = schema;
  const { default: defaultValue } = definitions;

  return {
    type: JsonSchemaType.Array,
    prefixItems: elements.map((element) => getAnyJsonSchema(element, context)),
    ...(isNotNullish(defaultValue) && { default: defaultValue }),
    minItems: elements.length,
    maxItems: elements.length,
    items: false
  };
};
