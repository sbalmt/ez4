import type { AllType, ReflectionTypes, TypeModel } from '@ez4/reflection';

import { isTypeClass, isTypeReference, isTypeTuple } from '@ez4/reflection';
import { getReferenceType, getTupleElements } from '@ez4/common/library';

import { InvalidRouteErrorTypeError } from '../../errors/http/route';
import { InvalidMcpErrorsTypeError } from '../../errors/mcp/route';

export const getMcpErrorsMetadata = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  if (!isTypeTuple(declaration)) {
    errorList.push(new InvalidMcpErrorsTypeError(parent.file));
    return undefined;
  }

  const errorTypes = getTupleElements(declaration);
  const errorNames: string[] = [];

  for (const errorType of errorTypes) {
    if (!isTypeReference(errorType)) {
      errorList.push(new InvalidRouteErrorTypeError(parent.file));
      continue;
    }

    const errorClass = getReferenceType(errorType, reflection);

    if (!isTypeClass(errorClass)) {
      errorList.push(new InvalidRouteErrorTypeError(parent.file));
      continue;
    }

    errorNames.push(errorClass.name);
  }

  if (errorNames.length) {
    return errorNames;
  }

  return undefined;
};
