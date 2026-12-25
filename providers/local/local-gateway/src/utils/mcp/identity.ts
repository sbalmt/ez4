import type { ValidationCustomHandler } from '@ez4/validator';
import type { ObjectSchema, UnionSchema } from '@ez4/schema';
import type { Http } from '@ez4/gateway';

import { McpInvalidParamsError } from '@ez4/gateway';
import { ServiceError } from '@ez4/runtime';

import { getIncomingRequestIdentity } from '../request/identity';

export const getIncomingMcpIdentity = async (
  schema: ObjectSchema | UnionSchema | undefined,
  identity: Http.Identity | undefined,
  onCustomValidation?: ValidationCustomHandler
): Promise<{ identity: Http.Identity } | undefined> => {
  try {
    const payload = await getIncomingRequestIdentity(schema, identity, onCustomValidation);

    return payload;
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
