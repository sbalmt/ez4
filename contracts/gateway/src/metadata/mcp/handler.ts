import type { AllType, ReflectionTypes, TypeCallback, TypeFunction, TypeModel } from '@ez4/reflection';
import type { Incomplete } from '@ez4/utils';
import type { McpHandler } from './types';

import { InvalidHandlerTypeError, getFunctionReferences, getFunctionSignature, isFunctionSignature } from '@ez4/common/library';
import { isTypeCallback, isTypeFunction } from '@ez4/reflection';
import { isObjectWith } from '@ez4/utils';

import { HttpNamespaceType } from '../http/types';
import { IncompleteHandlerError } from '../../errors/handler';
import { getWebProviderMetadata } from '../provider';
import { getMcpResponseMetadata } from './response';
import { getMcpRequestMetadata } from './request';

export const isMcpHandlerDeclaration = (type: AllType): type is TypeCallback | TypeFunction => {
  return isTypeCallback(type) || isTypeFunction(type);
};

export const getMcpHandlerMetadata = (
  type: AllType,
  parent: TypeModel,
  reflection: ReflectionTypes,
  errorList: Error[],
  external: boolean,
  workspacePath?: string
) => {
  if (!isMcpHandlerDeclaration(type)) {
    errorList.push(new InvalidHandlerTypeError(parent.file));
    return undefined;
  }

  const handler: Incomplete<McpHandler> = {
    ...getFunctionSignature(type)
  };

  const properties = new Set(['request', 'response']);

  if (type.parameters) {
    const [requestType, contextType] = type.parameters;

    if (requestType) {
      const request = getMcpRequestMetadata(requestType.value, parent, reflection, errorList);

      if (request) {
        handler.request = request;
        properties.delete('request');
      }
    }

    if (contextType) {
      const references = getFunctionReferences(contextType);

      if (references) {
        handler.references = references;
      }

      if (!external) {
        handler.provider = getWebProviderMetadata(contextType.value, parent, reflection, errorList, HttpNamespaceType, workspacePath);
        handler.isolated = true;
      }
    }
  }

  if (type.return) {
    const response = getMcpResponseMetadata(type.return, parent, reflection, errorList);

    if (response) {
      handler.response = response;
      properties.delete('response');
    }
  }

  if (properties.size || !isCompleteHandler(handler)) {
    errorList.push(new IncompleteHandlerError([...properties], type.file));
    return undefined;
  }

  return handler;
};

const isCompleteHandler = (type: Incomplete<McpHandler>): type is McpHandler => {
  return isObjectWith(type, ['request', 'response']) && isFunctionSignature(type);
};
