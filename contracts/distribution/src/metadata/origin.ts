import type { AllType, ReflectionTypes, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { Incomplete } from '@ez4/utils';
import type { CdnRegularOrigin, CdnBucketOrigin, CdnOrigin, CdnRewriteRule } from './types';

import {
  InvalidServicePropertyError,
  isModelDeclaration,
  getLinkedServiceObject,
  getLiteralTuple,
  getObjectMembers,
  getModelMembers,
  getPropertyNumber,
  getPropertyString,
  getReferenceType,
  hasHeritageType
} from '@ez4/common/library';

import { isModelProperty, isTypeObject, isTypeReference } from '@ez4/reflection';
import { isObjectWith } from '@ez4/utils';

import {
  IncompleteOriginError,
  IncorrectOriginTypeError,
  InvalidOriginTypeError,
  InvalidOriginsTypeError,
  InvalidOriginHeadersTypeError,
  InvalidOriginHeaderValueError
} from '../errors/origin';

import { compileRewritePattern } from '../utils/rewrite';
import { combineUri, formatUri } from '../utils/uri';
import { getCndRewriteRulesMetadata } from './rewrite';
import { getCdnCacheMetadata } from './cache';
import { CdnOriginType } from './types';

export const isCdnOriginDeclaration = (type: TypeModel) => {
  return (
    hasHeritageType(type, 'Cdn.DefaultRegularOrigin') ||
    hasHeritageType(type, 'Cdn.DefaultBucketOrigin') ||
    hasHeritageType(type, 'Cdn.RegularOrigin') ||
    hasHeritageType(type, 'Cdn.BucketOrigin')
  );
};

export const getCdnOriginsMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  workspacePath?: string
) => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;
  const originItems = getLiteralTuple(declaration);

  const resultList: CdnOrigin[] = [];

  if (!originItems) {
    errorList.push(new InvalidOriginsTypeError(parent.file));
    return resultList;
  }

  for (const origin of originItems) {
    const result = getCdnOriginMetadata(origin, parent, reflection, errorList, workspacePath);

    if (result) {
      resultList.push(result);
    }
  }

  return resultList;
};

export const getCdnOriginMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  workspacePath?: string
) => {
  if (!isTypeReference(type)) {
    return getOriginType(type, parent, reflection, errorList, workspacePath);
  }

  const declaration = getReferenceType(type, reflection);

  return getOriginType(declaration, parent, reflection, errorList, workspacePath);
};

const isCompleteOrigin = (type: Incomplete<CdnRegularOrigin & CdnBucketOrigin>): type is CdnOrigin => {
  return isObjectWith(type, ['type', 'domain']) || isObjectWith(type, ['type', 'bucket']);
};

const getOriginType = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[], workspacePath?: string) => {
  if (isTypeObject(type)) {
    return getTypeFromMembers(type, getObjectMembers(type), parent, reflection, errorList, workspacePath);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidOriginTypeError(parent.file));
    return undefined;
  }

  if (!isCdnOriginDeclaration(type)) {
    errorList.push(new IncorrectOriginTypeError(type.name, type.file));
    return undefined;
  }

  return getTypeFromMembers(type, getModelMembers(type), parent, reflection, errorList, workspacePath);
};

const getTypeFromMembers = (
  type: TypeObject | TypeModel,
  members: MemberType[],
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  workspacePath?: string
) => {
  const origin: Incomplete<CdnRegularOrigin & CdnBucketOrigin> = {};
  const properties = new Set(['domain', 'bucket']);

  for (const member of members) {
    if (!isModelProperty(member) || member.inherited) {
      continue;
    }

    switch (member.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, member.name, type.file));
        break;
      }

      case 'bucket': {
        if ((origin.bucket = getLinkedServiceObject(member, reflection, errorList, workspacePath)?.reference)) {
          origin.type = CdnOriginType.Bucket;
          properties.delete(member.name);
        }
        break;
      }

      case 'domain': {
        if ((origin.domain = getPropertyString(member))) {
          origin.type = CdnOriginType.Regular;
          properties.delete(member.name);
        }
        break;
      }

      case 'path':
      case 'protocol':
      case 'location': {
        if ((origin[member.name] = getPropertyString(member))) {
          properties.delete(member.name);
        }
        break;
      }

      case 'port': {
        origin.port = getPropertyNumber(member);
        break;
      }

      case 'rewrite': {
        origin.rewrite = getCndRewriteRulesMetadata(member.value, parent, reflection, errorList);
        break;
      }

      case 'headers': {
        origin.headers = getOriginHeaders(member.value, parent, reflection, errorList);
        break;
      }

      case 'cache': {
        origin.cache = getCdnCacheMetadata(member.value, parent, reflection, errorList);
        break;
      }
    }
  }

  if (!isCompleteOrigin(origin)) {
    errorList.push(new IncompleteOriginError([...properties], type.file));
    return undefined;
  }

  if (origin.rewrite) {
    applyRewriteBaseUri(origin.rewrite, origin.path);
  }

  return origin;
};

const getOriginHeaders = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  if (!isTypeObject(declaration) && !isModelDeclaration(declaration)) {
    errorList.push(new InvalidOriginHeadersTypeError(parent.file));
    return undefined;
  }

  const members = isTypeObject(declaration) ? getObjectMembers(declaration) : getModelMembers(declaration, true, reflection);
  const headers: Record<string, string> = {};

  for (const member of members) {
    if (!isModelProperty(member)) {
      continue;
    }

    const value = getPropertyString(member, reflection);

    if (value === undefined) {
      errorList.push(new InvalidOriginHeaderValueError(member.name, parent.file));
      continue;
    }

    headers[member.name] = value;
  }

  return headers;
};

const applyRewriteBaseUri = (rewriteRules: CdnRewriteRule[], pathPattern = '/') => {
  const [basePath] = pathPattern.split('*');
  const baseUri = formatUri(basePath);

  for (const rule of rewriteRules) {
    if (!rule.from.startsWith(baseUri)) {
      rule.from = combineUri(baseUri, rule.from);
    }

    rule.pattern = compileRewritePattern(rule.from);
  }
};
