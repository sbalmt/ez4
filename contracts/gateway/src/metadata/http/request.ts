import type { AllType, ReflectionTypes, TypeIntersection, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { HttpRequest } from './types';

import { isModelProperty, isTypeIntersection, isTypeObject, isTypeReference } from '@ez4/reflection';

import {
  InvalidServicePropertyError,
  isModelDeclaration,
  getDeclarationLabels,
  getObjectMembers,
  getModelMembers,
  getReferenceType,
  hasHeritageType
} from '@ez4/common/library';

import { getFullTypeName } from '../utils/name';
import { IncorrectRequestTypeError, InvalidRequestTypeError } from '../../errors/request';
import { getAuthIdentityMetadata } from '../auth/identity';
import { isIncomingProperty } from '../utils/incoming';
import { getWebParametersMetadata } from '../parameters';
import { getWebHeadersMetadata } from '../headers';
import { getWebQueryMetadata } from '../query';
import { getWebBodyMetadata } from '../body';
import { HttpNamespaceType } from './types';

const FULL_BASE_TYPE = getFullTypeName(HttpNamespaceType, 'Request');

export const isHttpRequestDeclaration = (type: TypeModel) => {
  return hasHeritageType(type, FULL_BASE_TYPE);
};

export const getHttpRequestMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[]
): HttpRequest | undefined => {
  if (isTypeIntersection(type)) {
    return getHttpRequestMetadata(type.elements[0], parent, reflection, errorList);
  }

  if (!isTypeReference(type)) {
    return getRequestType(type, parent, reflection, errorList);
  }

  const declaration = getReferenceType(type, reflection);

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

  if (!isHttpRequestDeclaration(type)) {
    errorList.push(new IncorrectRequestTypeError(type.name, FULL_BASE_TYPE, type.file));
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
  const request: HttpRequest = {};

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

      case 'headers': {
        request.headers = getWebHeadersMetadata(member.value, type, reflection, errorList, HttpNamespaceType);

        if (request.headers && description) {
          request.headers.description = description;
        }

        break;
      }

      case 'identity': {
        request.identity = getAuthIdentityMetadata(member.value, type, reflection, errorList, HttpNamespaceType);

        if (request.identity && description) {
          request.identity.description = description;
        }

        break;
      }

      case 'query': {
        request.query = getWebQueryMetadata(member.value, type, reflection, errorList, HttpNamespaceType);

        if (request.query && description) {
          request.query.description = description;
        }

        break;
      }

      case 'parameters': {
        request.parameters = getWebParametersMetadata(member.value, type, reflection, errorList, HttpNamespaceType);

        if (request.parameters && description) {
          request.parameters.description = description;
        }

        break;
      }

      case 'body': {
        request.body = getWebBodyMetadata(member.value, type, reflection, errorList, HttpNamespaceType);

        if (request.body && description) {
          request.body.description = description;
        }

        break;
      }
    }
  }

  return request;
};
