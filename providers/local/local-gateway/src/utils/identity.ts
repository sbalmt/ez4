import type { ValidationCustomHandler } from '@ez4/validator';
import type { ObjectSchema, UnionSchema } from '@ez4/schema';
import type { Http } from '@ez4/gateway';

import { resolveIdentity } from '@ez4/gateway/utils';

export const getIncomingRequestIdentity = async <T extends Http.Identity>(
  schema: ObjectSchema | UnionSchema | undefined,
  identity: T | undefined,
  onCustomValidation?: ValidationCustomHandler,
  onError?: (error: unknown) => unknown
) => {
  if (!schema) {
    return undefined;
  }

  try {
    const payload = await resolveIdentity(identity ?? {}, schema, onCustomValidation);

    return {
      identity: payload
    };
  } catch (error) {
    throw onError?.(error) ?? error;
  }
};
