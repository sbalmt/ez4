import type { AllType, ReflectionTypes, TypeCallback, TypeFunction, TypeIntersection, TypeModel, TypeObject } from '@ez4/reflection';
import type { QueueMessageSchema } from './types';

import { getIntersectionMembers, getReferenceType, hasHeritageType, isModelDeclaration } from '@ez4/common/library';
import { isModelProperty, isTypeIntersection, isTypeObject, isTypeReference, isTypeUnion } from '@ez4/reflection';
import { createUnionSchema, getIntersectionSchema, getObjectSchema } from '@ez4/schema/library';
import { isObjectSchema } from '@ez4/schema';

import { IncorrectMessageTypeError, InvalidMessageTypeError } from '../errors/message';

type TypeParent = TypeModel | TypeCallback | TypeFunction;

export const isQueueMessageDeclaration = (type: TypeModel) => {
  return hasHeritageType(type, 'Queue.Message');
};

export const getQueueMessageMetadata = (type: AllType, parent: TypeParent, reflection: ReflectionTypes, errorList: Error[]) => {
  if (!isTypeReference(type)) {
    return getMessageType(type, parent, reflection, errorList);
  }

  const declaration = getReferenceType(type, reflection);

  return getMessageType(declaration, parent, reflection, errorList);
};

const getMessageType = (
  type: AllType,
  parent: TypeParent,
  reflection: ReflectionTypes,
  errorList: Error[]
): QueueMessageSchema | undefined => {
  if (isTypeUnion(type)) {
    return getMessageFromUnion(type.elements, parent, reflection, errorList);
  }

  if (isTypeIntersection(type)) {
    return getMessageFromIntersection(type, parent, reflection, errorList);
  }

  if (isTypeObject(type)) {
    return getMessageSchema(type, reflection);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidMessageTypeError(parent.file));
    return undefined;
  }

  if (!isQueueMessageDeclaration(type)) {
    errorList.push(new IncorrectMessageTypeError(type.name, type.file));
    return undefined;
  }

  return getMessageSchema(type, reflection);
};

const getMessageFromUnion = (types: AllType[], parent: TypeParent, reflection: ReflectionTypes, errorList: Error[]) => {
  const schemaList = [];

  for (const type of types) {
    const schema = getQueueMessageMetadata(type, parent, reflection, errorList);

    if (schema) {
      schemaList.push(schema);
    }
  }

  return createUnionSchema({
    elements: schemaList
  });
};

const getMessageFromIntersection = (type: TypeIntersection, parent: TypeParent, reflection: ReflectionTypes, errorList: Error[]) => {
  const message = getIntersectionMembers(type, reflection).find((member) => isModelProperty(member) && member.name === 'message');

  if (message && isModelProperty(message)) {
    return getQueueMessageMetadata(message.value, parent, reflection, errorList);
  }

  const schema = getIntersectionSchema(type, reflection);

  if (schema && isObjectSchema(schema)) {
    return schema;
  }

  return undefined;
};

const getMessageSchema = (type: TypeObject | TypeModel | TypeIntersection, reflection: ReflectionTypes) => {
  const schema = getObjectSchema(type, reflection);

  if (schema && isObjectSchema(schema)) {
    return schema;
  }

  return undefined;
};
