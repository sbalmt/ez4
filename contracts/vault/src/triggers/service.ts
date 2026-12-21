import type { TypeClass } from '@ez4/reflection';

import { isVaultServiceDeclaration } from '../metadata/service';

export const getLinkedService = (declaration: TypeClass): string | null => {
  return isVaultServiceDeclaration(declaration) ? declaration.name : null;
};
