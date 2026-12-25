import type { AllType, ReflectionTypes, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { McpResponse } from './types';

import { isModelProperty, isTypeObject, isTypeReference } from '@ez4/reflection';
import { getAnySchema } from '@ez4/schema/library';
import { isObjectSchema } from '@ez4/schema';

import {
  InvalidServicePropertyError,
  getDeclarationDescription,
  getModelMembers,
  getObjectMembers,
  getReferenceType,
  hasHeritageType,
  isModelDeclaration
} from '@ez4/common/library';

import { IncorrectResponseTypeError, InvalidResponseTypeError } from '../../errors/response';
import { HttpNamespaceType } from '../http/types';
import { getFullTypeName } from '../utils/name';

const FULL_BASE_TYPE = getFullTypeName(HttpNamespaceType, 'McpResponse');

export const isMcpResponseDeclaration = (type: TypeModel) => {
  return hasHeritageType(type, FULL_BASE_TYPE);
};

export const getMcpResponseMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[]
): McpResponse | undefined => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  return getResponseType(declaration, parent, reflection, errorList);
};

const getResponseType = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  if (isTypeObject(type)) {
    return getTypeFromMembers(type, parent, getObjectMembers(type), reflection, errorList);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidResponseTypeError(FULL_BASE_TYPE, parent.file));
    return undefined;
  }

  if (!isMcpResponseDeclaration(type)) {
    errorList.push(new IncorrectResponseTypeError(type.name, FULL_BASE_TYPE, type.file));
    return undefined;
  }

  return getTypeFromMembers(type, parent, getModelMembers(type), reflection, errorList);
};

const getTypeFromMembers = (
  type: TypeObject | TypeModel,
  parent: TypeModel,
  members: MemberType[],
  reflection: ReflectionTypes,
  errorList: Error[]
) => {
  const response: McpResponse = {};

  for (const member of members) {
    if (!isModelProperty(member) || member.inherited) {
      continue;
    }

    const description = getDeclarationDescription(member);

    switch (member.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, member.name, type.file));
        break;
      }

      case 'content': {
        break;
      }

      case 'structuredContent': {
        const schema = getAnySchema(member.value, reflection, undefined, description);

        if (!schema || !isObjectSchema(schema)) {
          errorList.push(new InvalidResponseTypeError(FULL_BASE_TYPE, type.file));
        } else {
          response.schema = schema;
        }

        break;
      }
    }
  }

  return response;
};
