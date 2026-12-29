import type { ReflectionTypes, TypeIntersection } from '@ez4/reflection';
import type { MemberType } from './types';

import { isTypeIntersection, isTypeModel, isTypeObject, isTypeReference } from '@ez4/reflection';

import { getReferenceType } from './reference';
import { getObjectMembers } from './object';
import { getModelMembers } from './model';

export const getIntersectionMembers = (type: TypeIntersection, reflection?: ReflectionTypes) => {
  const allMembers = new Map<string, MemberType>();

  for (const element of type.elements) {
    const declaration = isTypeReference(element) && reflection ? getReferenceType(element, reflection) : element;

    const members = isTypeIntersection(declaration)
      ? getIntersectionMembers(declaration, reflection)
      : isTypeObject(declaration)
        ? getObjectMembers(declaration)
        : isTypeModel(declaration)
          ? getModelMembers(declaration)
          : [];

    for (const member of members) {
      allMembers.set(member.name, member);
    }
  }

  return [...allMembers.values()];
};
