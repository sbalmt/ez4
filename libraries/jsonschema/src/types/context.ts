import type { NamingStyle, ObjectSchema } from '@ez4/schema';
import type { JsonSchemaOptions } from './options';

export type JsonSchemaContext = {
  namingStyle?: NamingStyle;
  references: Record<number, ObjectSchema>;
  definitions: Set<number>;
};

export const createJsonSchemaContext = (options?: JsonSchemaOptions): JsonSchemaContext => {
  return {
    namingStyle: options?.namingStyle,
    definitions: new Set(),
    references: {}
  };
};
