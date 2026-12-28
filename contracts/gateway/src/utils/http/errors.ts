import type { HttpErrors } from '../../metadata/http/types';

import { ServiceError } from '@ez4/runtime';

export const getMappedHttpError = (error: Error, errorsMap: HttpErrors) => {
  const errorName = Object.getPrototypeOf(error)?.constructor?.name;
  const status = errorsMap[errorName] ?? errorsMap[error.name];

  if (!status) {
    return undefined;
  }

  return {
    status,
    message: error.message,
    name: errorName,
    ...(error instanceof ServiceError && {
      context: error.context
    })
  };
};
