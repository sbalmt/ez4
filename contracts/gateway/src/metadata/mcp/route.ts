import type { AllType, ReflectionTypes, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { Incomplete } from '@ez4/utils';
import type { McpRoute } from './types';

import { isModelProperty, isTypeObject } from '@ez4/reflection';
import { isEmptyObject, isObjectWith } from '@ez4/utils';

import {
  InvalidServicePropertyError,
  getLinkedVariablesObject,
  getDeclarationLabels,
  getModelMembers,
  getObjectMembers,
  getPropertyBoolean,
  getPropertyNumber,
  getPropertyString,
  getPropertyStringList,
  getServiceArchitecture,
  getServiceListener,
  getServiceLogLevel,
  getServiceMiddlewares,
  getServiceRuntime,
  hasHeritageType,
  isModelDeclaration
} from '@ez4/common/library';

import { IncompleteRouteError } from '../../errors/http/route';
import { getAuthHandlerMetadata } from '../auth/handler';
import { HttpNamespaceType } from '../http/types';
import { getFullTypeName } from '../utils/name';
import { isHttpPath } from '../utils/path';
import { getWebPreferencesMetadata } from '../preferences';
import { getMcpErrorsMetadata } from './errors';
import { getMcpToolsMetadata } from './tools';

export const isMcpRouteDeclaration = (type: AllType) => {
  return isModelDeclaration(type) && hasHeritageType(type, getFullTypeName(HttpNamespaceType, 'McpRoute'));
};

export const isMcpRouteType = (type: AllType) => {
  return isMcpRouteDeclaration(type) || (isTypeObject(type) && getObjectMembers(type).some(({ name }) => name === 'tools'));
};

export const getMcpRouteMetadata = (
  type: TypeObject | TypeModel,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const members = isTypeObject(type) ? getObjectMembers(type) : getModelMembers(type);

  return getMcpRouteFromMembers(type, parent, members, reflection, errorList, external, workspacePath);
};

const isCompleteMcpRoute = (type: Incomplete<McpRoute>): type is McpRoute => {
  return isObjectWith(type, ['name', 'path', 'tools']);
};

const getMcpRouteFromMembers = (
  type: TypeObject | TypeModel,
  parent: TypeModel,
  members: MemberType[],
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const route: Incomplete<McpRoute> = {};
  const properties = new Set(['name', 'path', 'tools']);

  const labels = getDeclarationLabels(type);

  if (!isEmptyObject(labels)) {
    route.labels = labels;
  }

  for (const member of members) {
    if (!isModelProperty(member) || member.inherited) {
      continue;
    }

    switch (member.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, member.name, type.file));
        break;
      }

      case 'path': {
        const path = getPropertyString(member);

        if (path && isHttpPath(path) && path.startsWith('POST ')) {
          properties.delete(member.name);
          route.path = path;
        }

        break;
      }

      case 'name': {
        if ((route.name = getPropertyString(member))) {
          properties.delete(member.name);
        }

        break;
      }

      case 'tools': {
        if ((route.tools = getMcpToolsMetadata(member.value, parent, reflection, errorList, external, workspacePath))) {
          properties.delete(member.name);
        }

        break;
      }

      case 'authorizer': {
        route.authorizer = getAuthHandlerMetadata(member.value, parent, reflection, errorList, external, HttpNamespaceType, workspacePath);
        break;
      }

      case 'preferences': {
        route.preferences = getWebPreferencesMetadata(member.value, parent, reflection, errorList, HttpNamespaceType);
        break;
      }

      case 'mcpErrors': {
        route.mcpErrors = getMcpErrorsMetadata(member.value, parent, reflection, errorList);
        break;
      }

      case 'memory':
      case 'timeout':
      case 'logRetention': {
        route[member.name] = getPropertyNumber(member);
        break;
      }

      case 'logLevel': {
        route[member.name] = getServiceLogLevel(member);
        break;
      }

      case 'architecture': {
        route[member.name] = getServiceArchitecture(member);
        break;
      }

      case 'runtime': {
        route[member.name] = getServiceRuntime(member);
        break;
      }

      case 'vpc':
      case 'cors':
      case 'disabled':
      case 'debug': {
        route[member.name] = getPropertyBoolean(member);
        break;
      }

      case 'files':
      case 'permissions': {
        route[member.name] = getPropertyStringList(member);
        break;
      }

      case 'middlewares': {
        route.middlewares = getServiceMiddlewares(member, reflection, errorList);
        break;
      }

      case 'listener': {
        route.listener = getServiceListener(member.value, errorList);
        break;
      }

      case 'variables': {
        route.variables = getLinkedVariablesObject(member, errorList);
        break;
      }
    }
  }

  if (!isCompleteMcpRoute(route)) {
    errorList.push(new IncompleteRouteError([...properties], type.file));
    return undefined;
  }

  return route;
};
