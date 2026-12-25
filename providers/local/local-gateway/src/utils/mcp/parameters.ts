import type { ObjectSchema } from '@ez4/schema';

import { createValidatorContext, getErrorDetails, validate } from '@ez4/validator';
import { SchemaType } from '@ez4/schema';
import { McpInvalidParamsError } from '@ez4/gateway';

export type McpToolCallParameters = {
  name: string;
  arguments?: unknown;
};

const PARAMETERS_SCHEMA: ObjectSchema = {
  type: SchemaType.Object,
  definitions: {
    extensible: true
  },
  properties: {
    name: {
      type: SchemaType.String
    },
    arguments: {
      type: SchemaType.Object,
      optional: true,
      properties: {},
      definitions: {
        extensible: true
      }
    }
  }
};

export const getMcpToolCallParameters = async (input: unknown): Promise<McpToolCallParameters> => {
  const validationContext = createValidatorContext({
    property: '$params'
  });

  const validationErrors = await validate(input, PARAMETERS_SCHEMA, validationContext);

  if (validationErrors.length) {
    throw new McpInvalidParamsError('Malformed tool call params.', {
      details: getErrorDetails(validationErrors)
    });
  }

  return input as McpToolCallParameters;
};
