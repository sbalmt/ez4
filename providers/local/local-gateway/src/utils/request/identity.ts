import type { ValidationCustomHandler } from '@ez4/validator';
import type { ObjectSchema, UnionSchema } from '@ez4/schema';
import type { Http } from '@ez4/gateway';

import { resolveIdentity } from '@ez4/gateway/utils';

export const getIncomingRequestIdentity = async <T extends Http.Identity>(
  schema: ObjectSchema | UnionSchema | undefined,
  identity: T | undefined,
  onCustomValidation?: ValidationCustomHandler
) => {
  if (!schema) {
    return undefined;
  }

  const payload = await resolveIdentity(identity ?? {}, schema, onCustomValidation);

  return {
    identity: payload
  };
};
