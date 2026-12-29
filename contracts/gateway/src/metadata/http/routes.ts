import type { AllType, EveryType, ModelProperty, ReflectionTypes, TypeModel } from '@ez4/reflection';
import type { HttpAnyRoute } from './types';

import { isTypeObject, isTypeReference, isTypeTuple } from '@ez4/reflection';
import { isModelDeclaration, getReferenceType, getTupleElements, hasHeritageType } from '@ez4/common/library';

import { isCatchAllRoute } from '../../utils/route';
import { IncorrectRouteTypeError, InvalidRoutesTypeError, InvalidRouteTypeError } from '../../errors/http/route';
import { getMcpRouteMetadata, isMcpRouteType } from '../mcp/route';
import { getFullTypeName } from '../utils/name';
import { getHttpRouteMetadata } from './route';
import { HttpNamespaceType } from './types';

export const isHttpRouteDeclaration = (type: AllType) => {
  return isModelDeclaration(type) && hasHeritageType(type, getFullTypeName(HttpNamespaceType, 'Route'));
};

export const getHttpLocalRoutes = (
  parent: TypeModel,
  member: ModelProperty,
  reflection: ReflectionTypes,
  errorList: Error[],
  workspacePath?: string
) => {
  return getHttpRoutes(parent, member, reflection, errorList, false, workspacePath);
};

export const getHttpRemoteRoutes = (parent: TypeModel, member: ModelProperty, reflection: ReflectionTypes, errorList: Error[]) => {
  return getHttpRoutes(parent, member, reflection, errorList, true);
};

const getHttpRoutes = (
  parent: TypeModel,
  member: ModelProperty,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const declaration = isTypeReference(member.value) ? getReferenceType(member.value, reflection) : member.value;

  if (isTypeTuple(declaration)) {
    return getRouteFromTuple(getTupleElements(declaration), parent, reflection, errorList, external, workspacePath);
  }

  errorList.push(new InvalidRoutesTypeError(parent.file));

  return undefined;
};

const getRouteFromTuple = (
  routeItems: EveryType[],
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const routeList: HttpAnyRoute[] = [];

  for (const route of routeItems) {
    const result = getTypeFromRoute(route, parent, reflection, errorList, external, workspacePath);

    if (result) {
      routeList.push(result);
    }
  }

  routeList.sort(({ path: routeA }, { path: routeB }) => {
    return Number(isCatchAllRoute(routeA)) - Number(isCatchAllRoute(routeB));
  });

  return routeList;
};

const getTypeFromRoute = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  return getRouteType(declaration, parent, reflection, errorList, external, workspacePath);
};

const getRouteType = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  if (isTypeObject(type)) {
    if (isMcpRouteType(type)) {
      return getMcpRouteMetadata(type, parent, reflection, errorList, external, workspacePath);
    }

    return getHttpRouteMetadata(type, parent, reflection, errorList, external, workspacePath);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidRouteTypeError(parent.file));
    return undefined;
  }

  if (isMcpRouteType(type)) {
    return getMcpRouteMetadata(type, parent, reflection, errorList, external, workspacePath);
  }

  if (isHttpRouteDeclaration(type)) {
    return getHttpRouteMetadata(type, parent, reflection, errorList, external, workspacePath);
  }

  errorList.push(new IncorrectRouteTypeError(type.name, type.file));

  return undefined;
};
