import type { AllType, ReflectionTypes, TypeClass } from '@ez4/reflection';
import type { Incomplete } from '@ez4/utils';
import type { HttpService } from './types';

import {
  DuplicateServiceError,
  InvalidServicePropertyError,
  isExternalDeclaration,
  isClassDeclaration,
  getLinkedServicesObject,
  getLinkedVariablesObject,
  getDeclarationDescription,
  getDeclarationSummary,
  getModelMembers,
  getPropertyString,
  hasHeritageType
} from '@ez4/common/library';

import { isModelProperty } from '@ez4/reflection';
import { isObjectWith } from '@ez4/utils';

import { getFullTypeName } from '../utils/name';
import { attachProviderLinkedServices } from '../utils/provider';
import { IncompleteServiceError } from '../../errors/service';
import { createHttpService, HttpNamespaceType, isHttpMcpRoute } from './types';
import { getHttpDefaultsMetadata } from './defaults';
import { getHttpAccessMetadata } from './access';
import { getHttpCacheMetadata } from './cache';
import { getHttpLocalRoutes } from './routes';
import { getHttpCorsMetadata } from './cors';

export const isHttpServiceDeclaration = (type: AllType): type is TypeClass => {
  return isClassDeclaration(type) && hasHeritageType(type, getFullTypeName(HttpNamespaceType, 'Service'));
};

export const getHttpServicesMetadata = (reflection: ReflectionTypes, workspacePath?: string) => {
  const allServices: Record<string, HttpService> = {};
  const errorList: Error[] = [];

  for (const identity in reflection) {
    const declaration = reflection[identity];

    if (!isHttpServiceDeclaration(declaration) || isExternalDeclaration(declaration, workspacePath)) {
      continue;
    }

    const { file: fileName } = declaration;

    const properties = new Set(['routes']);

    const service = createHttpService(
      declaration.name,
      fileName,
      getDeclarationDescription(declaration),
      getDeclarationSummary(declaration)
    );

    for (const member of getModelMembers(declaration)) {
      if (!isModelProperty(member) || member.inherited) {
        continue;
      }

      switch (member.name) {
        default: {
          errorList.push(new InvalidServicePropertyError(service.name, member.name, fileName));
          break;
        }

        case 'routes': {
          if ((service.routes = getHttpLocalRoutes(declaration, member, reflection, errorList, workspacePath))) {
            properties.delete(member.name);
          }
          break;
        }

        case 'name': {
          service.displayName = getPropertyString(member);
          break;
        }

        case 'defaults': {
          service.defaults = getHttpDefaultsMetadata(member.value, declaration, reflection, errorList);
          break;
        }

        case 'cache': {
          service.cache = getHttpCacheMetadata(member.value, declaration, reflection, errorList);
          break;
        }

        case 'access': {
          service.access = getHttpAccessMetadata(member.value, declaration, reflection, errorList);
          break;
        }

        case 'cors': {
          service.cors = getHttpCorsMetadata(member.value, declaration, reflection, errorList);
          break;
        }

        case 'variables': {
          service.variables = getLinkedVariablesObject(member, errorList);
          break;
        }

        case 'services': {
          service.services = getLinkedServicesObject(member, reflection, errorList, workspacePath);
          break;
        }
      }
    }

    if (!isCompleteService(service)) {
      errorList.push(new IncompleteServiceError([...properties], fileName));
      continue;
    }

    if (allServices[declaration.name]) {
      errorList.push(new DuplicateServiceError(declaration.name, fileName));
      continue;
    }

    attachLinkedServices(service, reflection, errorList, fileName, workspacePath);

    allServices[declaration.name] = service;
  }

  return {
    services: allServices,
    errors: errorList
  };
};

const isCompleteService = (type: Incomplete<HttpService>): type is HttpService => {
  return isObjectWith(type, ['routes', 'variables', 'services']);
};

const attachLinkedServices = (
  service: HttpService,
  reflection: ReflectionTypes,
  errorList: Error[],
  fileName?: string,
  workspacePath?: string
) => {
  for (const route of service.routes) {
    if (route.authorizer) {
      attachProviderLinkedServices(route.authorizer, service.services, reflection, errorList, fileName, workspacePath);
    }

    if (!isHttpMcpRoute(route)) {
      attachProviderLinkedServices(route.handler, service.services, reflection, errorList, fileName, workspacePath);
      continue;
    }

    for (const { handler } of route.tools) {
      attachProviderLinkedServices(handler, service.services, reflection, errorList, fileName, workspacePath);
    }
  }
};
