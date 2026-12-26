import type { TypeCallback, TypeFunction, TypeParameter } from '@ez4/reflection';
import type { AnyObject } from '@ez4/utils';

import { isObjectWith } from '@ez4/utils';
import { isEmptyObject } from '@ez4/utils';

import { getDeclarationLabels } from './declaration';
import type { DeclarationLabels } from './declaration';

export type FunctionSignature = {
  name: string;
  file: string;
  position: [number, number];
  references?: string[];
  labels?: DeclarationLabels;
  module?: string;
};

export const isFunctionSignature = (type: AnyObject): type is FunctionSignature => {
  return isObjectWith(type, ['name', 'file', 'position']);
};

export const getFunctionSignature = (type: TypeCallback | TypeFunction) => {
  const { name, file, position, module } = type;

  const labels = getDeclarationLabels(type);

  const metadata = {
    ...(name && { name }),
    ...(file && { file }),
    ...(position && { position: [position.line, position.character] }),
    ...(!isEmptyObject(labels) && { labels }),
    ...(module && { module })
  };

  if (isFunctionSignature(metadata)) {
    return metadata;
  }

  return undefined;
};

export const getFunctionReferences = (type: TypeParameter) => {
  const useAllReferences = type.bindings?.some(({ spread }) => spread);

  if (!useAllReferences) {
    return type.bindings?.map(({ name }) => name);
  }

  return undefined;
};
