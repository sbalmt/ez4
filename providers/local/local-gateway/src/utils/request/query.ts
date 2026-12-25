import type { ValidationCustomHandler } from '@ez4/validator';
import type { HttpPreferences } from '@ez4/gateway/library';
import type { ObjectSchema } from '@ez4/schema';

import { resolveQueryStrings } from '@ez4/gateway/utils';

export const getIncomingRequestQuery = async (
  schema: ObjectSchema | undefined,
  query: Record<string, string> | undefined,
  preferences?: HttpPreferences,
  onCustomValidation?: ValidationCustomHandler
) => {
  if (!schema) {
    return undefined;
  }

  const payload = await resolveQueryStrings(query ?? {}, schema, preferences, onCustomValidation);

  return {
    query: payload
  };
};
