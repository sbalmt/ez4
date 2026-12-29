import type { ValidationCustomHandler } from '@ez4/validator';
import type { HttpPreferences } from '@ez4/gateway/library';
import type { AnySchema } from '@ez4/schema';
import type { Http } from '@ez4/gateway';

import { resolveMcpToolArguments } from '@ez4/gateway/utils';
import { McpInvalidParamsError } from '@ez4/gateway';
import { ServiceError } from '@ez4/runtime';

export const getIncomingMcpArguments = async (
  schema: AnySchema,
  input: unknown,
  preferences?: HttpPreferences,
  onCustomValidation?: ValidationCustomHandler
): Promise<{ arguments: Http.JsonBody }> => {
  try {
    const payload = await resolveMcpToolArguments(input as Http.JsonBody, schema, preferences, onCustomValidation);

    return {
      arguments: payload
    };
  } catch (error) {
    if (error instanceof ServiceError) {
      throw new McpInvalidParamsError(error.message, error.context);
    }

    if (error instanceof Error) {
      throw new McpInvalidParamsError(error.message);
    }

    throw error;
  }
};
