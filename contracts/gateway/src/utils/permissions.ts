import { HttpForbiddenError } from '@ez4/gateway';
import { isAnyString } from '@ez4/utils';

export const assertRequiredPermissions = (permissions: readonly unknown[] | undefined, required: string[] | undefined) => {
  if (!hasRequiredPermissions(permissions, required)) {
    throw new HttpForbiddenError('Insufficient permissions.');
  }
};

export const hasRequiredPermissions = (permissions: readonly unknown[] | undefined, required: string[] | undefined) => {
  if (required?.length) {
    const normalized = new Set(permissions?.filter(isAnyString));

    return required.every((permission) => {
      return normalized.has(permission);
    });
  }

  return true;
};
