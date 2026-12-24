import type { AnyObject } from '@ez4/utils';
import type { JsonSchemaType } from './type';

export type JsonSchemaPrimitive = string | number | boolean | null;

export type JsonSchemaValue = JsonSchemaPrimitive | JsonSchemaValue[] | AnyObject;

export type JsonSchemaDefinition = boolean | JsonSchema;

export type JsonSchemaLiteralDefinitions = {
  default?: JsonSchemaPrimitive | object;
  value?: JsonSchemaPrimitive | object;
};

export type JsonSchema = {
  $schema?: string;
  $ref?: string;
  $defs?: Record<string, JsonSchema>;
  type?: `${JsonSchemaType}`;
  const?: JsonSchemaValue;
  enum?: JsonSchemaPrimitive[];
  default?: JsonSchemaValue;
  description?: string;
  title?: string;
  format?: string;
  contentEncoding?: string;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  minItems?: number;
  maxItems?: number;
  pattern?: string;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  propertyNames?: JsonSchema;
  additionalProperties?: JsonSchemaDefinition;
  items?: JsonSchemaDefinition;
  prefixItems?: JsonSchema[];
  anyOf?: JsonSchema[];
  allOf?: JsonSchema[];
  oneOf?: JsonSchema[];
  not?: JsonSchema;
};
