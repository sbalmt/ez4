import type { AllType, ModelHeritage, ReflectionTypes, TypeReference } from '@ez4/reflection';

import { isTypeObject, isTypeModel, isModelProperty, isTypeReference } from '@ez4/reflection';
import { getLiteralBoolean, getLiteralNumber, getLiteralString, getLiteralTuple } from './value';
import { getObjectMembers } from './object';
import { getModelMembers } from './model';

export const getReferenceName = (type: TypeReference | ModelHeritage) => {
  const [, typeName] = type.path.split(':');

  return typeName;
};

export const getReferenceType = (type: TypeReference, reflection: ReflectionTypes): AllType => {
  const reference = reflection[type.path];

  if (!reference) {
    throw new Error(`Reference '${type.path}' could not be found.`);
  }

  if (!type.index) {
    return reference;
  }

  const member = getIndexedReferenceMember(reference, type.index, reflection);

  if (!member) {
    throw new Error(`Model ${reference.name} doesn't have the expected '${type.index}' member.`);
  }

  if (!isModelProperty(member)) {
    throw new Error(`Member '${type.index}' on model ${reference.name} isn't a property.`);
  }

  if (isTypeReference(member.value)) {
    return getReferenceType(member.value, reflection);
  }

  return member.value;
};

export const tryGetReferenceType = (type: TypeReference, reflection: ReflectionTypes) => {
  try {
    return getReferenceType(type, reflection);
  } catch {
    return undefined;
  }
};

export const getReferenceBoolean = (type: AllType, reflection: ReflectionTypes) => {
  if (!isTypeReference(type) || !type.index) {
    return undefined;
  }

  try {
    const reference = getReferenceType(type, reflection);
    return getLiteralBoolean(reference);
  } catch {
    return undefined;
  }
};

export const getReferenceNumber = (type: AllType, reflection: ReflectionTypes) => {
  if (!isTypeReference(type) || !type.index) {
    return undefined;
  }

  try {
    const reference = getReferenceType(type, reflection);
    return getLiteralNumber(reference);
  } catch {
    return undefined;
  }
};

export const getReferenceString = (type: AllType, reflection: ReflectionTypes) => {
  if (!isTypeReference(type) || !type.index) {
    return undefined;
  }

  try {
    const reference = getReferenceType(type, reflection);
    return getLiteralString(reference);
  } catch {
    return undefined;
  }
};

export const getReferenceTuple = (type: AllType, reflection: ReflectionTypes) => {
  if (!isTypeReference(type) || !type.index) {
    return undefined;
  }

  try {
    const reference = getReferenceType(type, reflection);
    return getLiteralTuple(reference);
  } catch {
    return undefined;
  }
};

export const getReferenceModel = (type: AllType, reflection: ReflectionTypes) => {
  if (!isTypeReference(type) || !type.index) {
    return undefined;
  }

  return tryGetReferenceType(type, reflection);
};

const getIndexedReferenceMember = (type: AllType, index: string, reflection: ReflectionTypes) => {
  if (isTypeModel(type)) {
    return getModelMembers(type, true, reflection).find(({ name }) => name === index);
  }

  if (isTypeObject(type)) {
    return getObjectMembers(type).find(({ name }) => name === index);
  }

  throw new Error(`Model or object type is expected for index reference.`);
};
