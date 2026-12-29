import type { ValidationCustomHandler } from '@ez4/validator';
import type { HttpDataSchema } from '@ez4/gateway/library';
import type { Http } from '@ez4/gateway';

import { isObjectSchema, isScalarSchema } from '@ez4/schema';
import { resolveRequestBody } from '@ez4/gateway/utils';

export const getIncomingRequestBody = async (
  body: HttpDataSchema | undefined,
  data: Buffer | string | undefined,
  preferences?: Http.Preferences,
  onCustomValidation?: ValidationCustomHandler
) => {
  if (!body) {
    return undefined;
  }

  const content = data?.toString();

  if (isScalarSchema(body) || (isObjectSchema(body) && body.definitions?.encoded)) {
    const payload = await resolveRequestBody(content, body, preferences, onCustomValidation);

    return {
      body: payload
    };
  }

  const payload = await resolveRequestBody(content && JSON.parse(content), body, preferences, onCustomValidation);

  return {
    body: payload
  };
};
