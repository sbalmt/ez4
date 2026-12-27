import type { ReflectionTypes, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { ObjectSchema } from '@ez4/schema';
import type { Incomplete } from '@ez4/utils';
import type { HttpRoute } from './types';

import { isModelProperty, isTypeObject } from '@ez4/reflection';
import { isEmptyObject, isObjectWith } from '@ez4/utils';
import {
  InvalidServicePropertyError,
  getLinkedVariablesObject,
  getDeclarationLabels,
  getPropertyNumber,
  getPropertyString,
  getPropertyStringList,
  getPropertyBoolean,
  getObjectMembers,
  getModelMembers,
  getServiceListener,
  getServiceMiddlewares,
  getServiceArchitecture,
  getServiceLogLevel,
  getServiceRuntime
} from '@ez4/common/library';

import { IncompleteRouteError } from '../../errors/http/route';
import { MismatchParametersTypeError } from '../../errors/parameters';
import { getWebPreferencesMetadata } from '../preferences';
import { getAuthHandlerMetadata } from '../auth/handler';
import { isHttpPath } from '../utils/path';
import { getHttpErrorsMetadata } from './errors';
import { getHttpHandlerMetadata } from './handler';
import { HttpNamespaceType } from './types';

const isCompleteRoute = (type: Incomplete<HttpRoute>): type is HttpRoute => {
  return isObjectWith(type, ['path', 'handler']);
};

export const getHttpRouteMetadata = (
  type: TypeObject | TypeModel,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const members = isTypeObject(type) ? getObjectMembers(type) : getModelMembers(type);

  return getHttpRouteFromMembers(type, parent, members, reflection, errorList, external, workspacePath);
};

const getHttpRouteFromMembers = (
  type: TypeObject | TypeModel,
  parent: TypeModel,
  members: MemberType[],
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const route: Incomplete<HttpRoute> = {};
  const properties = new Set(['path', 'handler']);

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

      case 'name': {
        route.name = getPropertyString(member);
        break;
      }

      case 'path': {
        const path = getPropertyString(member);

        if (path && isHttpPath(path)) {
          properties.delete(member.name);
          route.path = path;
        }
        break;
      }

      case 'handler': {
        if ((route.handler = getHttpHandlerMetadata(member.value, parent, reflection, errorList, external, workspacePath))) {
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

      case 'httpErrors': {
        route.httpErrors = getHttpErrorsMetadata(member.value, parent, reflection, errorList);
        break;
      }

      case 'memory':
      case 'timeout':
      case 'logRetention':
        route[member.name] = getPropertyNumber(member);
        break;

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
      case 'debug':
        route[member.name] = getPropertyBoolean(member);
        break;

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

  if (!isCompleteRoute(route)) {
    errorList.push(new IncompleteRouteError([...properties], type.file));
    return undefined;
  }

  const mismatchParameters = getMismatchParameters(route.path, route.handler.request?.parameters);

  if (mismatchParameters.length) {
    errorList.push(new MismatchParametersTypeError(mismatchParameters, parent.file));
    return undefined;
  }

  return route;
};

const getMismatchParameters = (path: string, parametersSchema: ObjectSchema | undefined) => {
  const allParameters = path.matchAll(/\{([\w_-]+)\}/g);
  const allMismatches = [];

  for (const pathParameter of allParameters) {
    const [, parameterName] = pathParameter;

    if (!parametersSchema?.properties[parameterName]) {
      allMismatches.push(parameterName);
    }
  }

  return allMismatches;
};
