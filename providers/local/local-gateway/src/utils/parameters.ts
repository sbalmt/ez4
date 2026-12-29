import type { ValidationCustomHandler } from '@ez4/validator';
import type { ObjectSchema } from '@ez4/schema';

import { resolvePathParameters } from '@ez4/gateway/utils';

export const getIncomingRequestParameters = async (
  schema: ObjectSchema | undefined,
  parameters: Record<string, string> | undefined,
  onCustomValidation?: ValidationCustomHandler
) => {
  if (!schema) {
    return undefined;
  }

  const payload = await resolvePathParameters(parameters ?? {}, schema, onCustomValidation);

  return {
    parameters: payload
  };
};
