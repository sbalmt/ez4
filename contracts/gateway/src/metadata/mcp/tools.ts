import type { AllType, ReflectionTypes, TypeClass, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { Incomplete } from '@ez4/utils';
import type { McpTool } from './types';

import { isModelProperty, isTypeObject, isTypeReference, isTypeTuple } from '@ez4/reflection';
import { isEmptyObject, isObjectWith } from '@ez4/utils';

import {
  InvalidServicePropertyError,
  getModelMembers,
  getDeclarationLabels,
  getObjectMembers,
  getPropertyString,
  getPropertyStringList,
  getReferenceType,
  getTupleElements,
  hasHeritageType,
  isClassDeclaration,
  isModelDeclaration
} from '@ez4/common/library';

import { IncompleteHandlerError } from '../../errors/handler';
import { HttpNamespaceType } from '../http/types';
import { getFullTypeName } from '../utils/name';
import { getMcpHandlerMetadata } from './handler';

export const getMcpToolsMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
): McpTool[] | undefined => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  if (!isTypeTuple(declaration)) {
    errorList.push(new InvalidServicePropertyError(parent.name, 'tools', parent.file));
    return undefined;
  }

  const tools: McpTool[] = [];

  for (const element of getTupleElements(declaration)) {
    const tool = getMcpToolMetadata(element, parent, reflection, errorList, external, workspacePath);

    if (tool) {
      tools.push(tool);
    }
  }

  return tools;
};

export const isMcpToolDeclaration = (type: AllType): type is TypeClass => {
  return isClassDeclaration(type) && hasHeritageType(type, getFullTypeName(HttpNamespaceType, 'McpTool'));
};

export const getMcpToolMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
): McpTool | undefined => {
  const declaration = isTypeReference(type) ? getReferenceType(type, reflection) : type;

  return getToolType(declaration, parent, reflection, errorList, external, workspacePath);
};

const getToolType = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  if (isTypeObject(type)) {
    return getMcpToolFromMembers(type, parent, getObjectMembers(type), reflection, errorList, external, workspacePath);
  }

  if (!isModelDeclaration(type) || !isMcpToolDeclaration(type)) {
    errorList.push(new InvalidServicePropertyError(parent.name, 'tools', parent.file));
    return undefined;
  }

  return getMcpToolFromMembers(type, parent, getModelMembers(type), reflection, errorList, external, workspacePath);
};

const getMcpToolFromMembers = (
  type: TypeClass | TypeObject,
  parent: TypeModel,
  members: MemberType[],
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
): McpTool | undefined => {
  const tool: Incomplete<McpTool> = {};
  const properties = new Set(['handler']);

  const labels = getDeclarationLabels(type);

  if (!isEmptyObject(labels)) {
    tool.labels = labels;
  }

  for (const member of members) {
    if (!isModelProperty(member) || member.inherited) {
      continue;
    }

    switch (member.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, member.name, parent.file));
        break;
      }

      case 'name': {
        tool.name = getPropertyString(member);
        break;
      }

      case 'permissions': {
        tool.permissions = getPropertyStringList(member);
        break;
      }

      case 'handler': {
        const handler = getMcpHandlerMetadata(member.value, parent, reflection, errorList, external, workspacePath);

        if (handler) {
          tool.handler = handler;
          properties.delete(member.name);
        }

        break;
      }
    }
  }

  if (!isCompleteTool(tool)) {
    errorList.push(new IncompleteHandlerError([...properties], parent.file));
    return undefined;
  }

  return tool;
};

const isCompleteTool = (type: Incomplete<McpTool>): type is McpTool => {
  return isObjectWith(type, ['handler']);
};
