import type { AllType, ReflectionTypes, TypeIntersection, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { Incomplete } from '@ez4/utils';
import type { McpRequest } from './types';

import { isModelProperty, isTypeIntersection, isTypeObject, isTypeReference } from '@ez4/reflection';
import { isObjectSchema } from '@ez4/schema';
import { getAnySchema } from '@ez4/schema/library';
import { isObjectWith } from '@ez4/utils';

import {
  InvalidServicePropertyError,
  hasHeritageType,
  isModelDeclaration,
  getDeclarationLabels,
  getIntersectionMembers,
  getModelMembers,
  getObjectMembers,
  getReferenceType
} from '@ez4/common/library';

import { IncorrectRequestTypeError, InvalidRequestTypeError } from '../../errors/request';
import { getAuthIdentityMetadata } from '../auth/identity';
import { isIncomingProperty } from '../utils/incoming';
import { HttpNamespaceType } from '../http/types';
import { getFullTypeName } from '../utils/name';

const FULL_BASE_TYPE = getFullTypeName(HttpNamespaceType, 'McpRequest');

export const isMcpRequestDeclaration = (type: TypeModel) => {
  return hasHeritageType(type, FULL_BASE_TYPE);
};

export const getMcpRequestMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[]
): McpRequest | undefined => {
  if (isTypeIntersection(type)) {
    const members = getIntersectionMembers(type, reflection);

    return getTypeFromMembers(type, parent, members, reflection, errorList);
  }

  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  return getRequestType(declaration, parent, reflection, errorList);
};

const getRequestType = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  if (isTypeObject(type)) {
    return getTypeFromMembers(type, parent, getObjectMembers(type), reflection, errorList);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidRequestTypeError(FULL_BASE_TYPE, parent.file));
    return undefined;
  }

  if (!isMcpRequestDeclaration(type)) {
    errorList.push(new IncorrectRequestTypeError(type.name, FULL_BASE_TYPE, parent.file));
    return undefined;
  }

  return getTypeFromMembers(type, parent, getModelMembers(type), reflection, errorList);
};

const getTypeFromMembers = (
  type: TypeObject | TypeModel | TypeIntersection,
  parent: TypeModel,
  members: MemberType[],
  reflection: ReflectionTypes,
  errorList: Error[]
) => {
  const request: Incomplete<McpRequest> = {};

  for (const member of members) {
    if (!isModelProperty(member) || isIncomingProperty(member.name) || member.inherited) {
      continue;
    }

    const { description } = getDeclarationLabels(member);

    switch (member.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, member.name, type.file));
        break;
      }

      case 'identity': {
        request.identity = getAuthIdentityMetadata(member.value, type, reflection, errorList, HttpNamespaceType);

        if (request.identity && description) {
          request.identity.description = description;
        }

        break;
      }

      case 'arguments': {
        const schema = getAnySchema(member.value, reflection, undefined, description);

        if (schema && isObjectSchema(schema)) {
          request.arguments = schema;
        }

        break;
      }
    }
  }

  if (!isCompleteRequest(request)) {
    errorList.push(new InvalidRequestTypeError(FULL_BASE_TYPE, parent.file));
    return undefined;
  }

  return request;
};

const isCompleteRequest = (type: Incomplete<McpRequest>): type is McpRequest => {
  return isObjectWith(type, ['arguments']);
};
