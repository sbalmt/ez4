import type { ObjectSchema } from '@ez4/schema';
import type { JsonSchema } from '../types/jsonschema';
import type { JsonSchemaContext } from '../types/context';

import { getPropertyName } from '@ez4/schema';
import { isNotNullish } from '@ez4/utils';

import { JsonSchemaType } from '../types/type';
import { getAnyJsonSchema } from './any';

export const getObjectJsonSchema = (schema: ObjectSchema, context: JsonSchemaContext): JsonSchema => {
  const { definitions } = schema;

  if (definitions?.encoded) {
    return {
      type: JsonSchemaType.String,
      contentEncoding: 'base64',
      ...getObjectJsonSchemaDefinitions(schema)
    };
  }

  const properties: Record<string, JsonSchema> = {};
  const required: string[] = [];

  for (const [propertyKey, propertySchema] of Object.entries(schema.properties)) {
    const propertyName = propertySchema.alias ?? getPropertyName(propertyKey, context.namingStyle);

    properties[propertyName] = getAnyJsonSchema(propertySchema, context);

    if (!propertySchema.optional && !propertySchema.nullable) {
      required.push(propertyName);
    }
  }

  return {
    type: JsonSchemaType.Object,
    properties,
    ...(required.length > 0 && { required }),
    ...getObjectJsonSchemaDefinitions(schema),
    ...(schema.additional
      ? {
          propertyNames: getAnyJsonSchema(schema.additional.property, context),
          additionalProperties: getAnyJsonSchema(schema.additional.value, context)
        }
      : {
          additionalProperties: !!definitions?.extensible
        })
  };
};

const getObjectJsonSchemaDefinitions = (schema: ObjectSchema) => {
  const { default: defaultValue, value } = schema.definitions ?? {};

  return {
    ...(isNotNullish(defaultValue) && { default: defaultValue }),
    ...(isNotNullish(value) && { const: value })
  };
};
