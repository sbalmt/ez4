import type { ObjectSchema } from '@ez4/schema';
import type { AnyObject } from '@ez4/utils';

import { createValidatorContext, getErrorDetails, validate } from '@ez4/validator';
import { McpInvalidParamsError } from '@ez4/gateway';
import { SchemaType } from '@ez4/schema';

type McpToolCallParameters = {
  name: string;
  arguments?: AnyObject;
};

const TOOL_CALL_PARAMETERS_SCHEMA: ObjectSchema = {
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

/**
 * Validate and resolve MCP tool call parameters.
 *
 * @param input Tool call parameters.
 * @returns Returns the validated tool call parameters.
 */
export const resolveMcpToolCallParameters = async (input: unknown): Promise<McpToolCallParameters> => {
  const validationContext = createValidatorContext({
    property: '$params'
  });

  const validationErrors = await validate(input, TOOL_CALL_PARAMETERS_SCHEMA, validationContext);

  if (validationErrors.length) {
    throw new McpInvalidParamsError('Malformed tool call params.', {
      details: getErrorDetails(validationErrors)
    });
  }

  return input as McpToolCallParameters;
};
