import type { ValidationCustomHandler } from '@ez4/validator';
import type { ObjectSchema } from '@ez4/schema';

import { resolveHeaders } from '@ez4/gateway/utils';

export const getIncomingRequestHeaders = async (
  schema: ObjectSchema | undefined,
  headers: Record<string, string> | undefined,
  onCustomValidation?: ValidationCustomHandler
) => {
  if (!schema) {
    return undefined;
  }

  const payload = await resolveHeaders(headers ?? {}, schema, onCustomValidation);

  return {
    headers: payload
  };
};
