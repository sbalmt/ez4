import { arrayUnique } from '@ez4/utils';

export const getContextReferences = (...functions: ({ references?: string[] } | undefined)[]) => {
  if (functions.every((current) => current === undefined || current.references !== undefined)) {
    return arrayUnique(...functions.map((current) => current?.references));
  }

  return undefined;
};
