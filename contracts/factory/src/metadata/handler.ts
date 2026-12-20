import type { AllType, TypeCallback, TypeFunction } from '@ez4/reflection';

import { InvalidHandlerTypeError, getFunctionSignature, getFunctionReferences } from '@ez4/common/library';
import { isTypeCallback, isTypeFunction } from '@ez4/reflection';

import { IncompleteHandlerError } from '../errors/handler';

export const isFactoryHandlerDeclaration = (type: AllType): type is TypeCallback | TypeFunction => {
  return isTypeCallback(type) || isTypeFunction(type);
};

export const getFactoryHandlerMetadata = (type: AllType, errorList: Error[], fileName?: string) => {
  if (!isFactoryHandlerDeclaration(type)) {
    errorList.push(new InvalidHandlerTypeError(fileName));
    return undefined;
  }

  const handler = getFunctionSignature(type);

  if (!handler) {
    errorList.push(new IncompleteHandlerError(type.file));
    return undefined;
  }

  if (type.parameters) {
    const [contextType] = type.parameters;

    if (contextType) {
      const references = getFunctionReferences(contextType);

      if (references) {
        handler.references = references;
      }
    }
  }

  return handler;
};
