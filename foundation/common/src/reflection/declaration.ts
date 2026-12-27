import type {
  EnumMember,
  EveryMemberType,
  TypeCallback,
  TypeClass,
  TypeEnum,
  TypeFunction,
  TypeInterface,
  TypeObject
} from '@ez4/reflection';

import { relative, resolve } from 'node:path';

type DeclarationTypes = TypeEnum | TypeClass | TypeInterface | TypeFunction | TypeCallback | TypeObject;

type TaggableDeclarationTypes = DeclarationTypes | EveryMemberType | EnumMember;

export type DeclarationLabels = Record<string, string>;

export const getDeclarationLabels = (type: TaggableDeclarationTypes): DeclarationLabels => {
  const labels: DeclarationLabels = {};

  for (const { name, text } of type.tags ?? []) {
    if (text) {
      labels[name] = labels[name] ? `${labels[name]}\n${text}` : text;
    }
  }

  return labels;
};

export const isExternalDeclaration = (type: DeclarationTypes, workspacePath?: string) => {
  if (type.file) {
    const currentDirectory = workspacePath ?? process.cwd();
    const cureentPath = resolve(currentDirectory, type.file);

    return relative(currentDirectory, cureentPath).startsWith('..');
  }

  return false;
};
