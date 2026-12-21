import type { AllType, ReflectionTypes, TypeClass, TypeInterface, TypeModel } from '@ez4/reflection';
import type { MemberType } from './types';

import { isTypeClass, isTypeInterface } from '@ez4/reflection';
import { getReferenceName } from './reference';

export const isClassDeclaration = (type: AllType): type is TypeClass => {
  return isTypeClass(type) && !!type.modifiers?.declare;
};

export const isInterfaceDeclaration = (type: AllType): type is TypeInterface => {
  return isTypeInterface(type);
};

export const isModelDeclaration = (type: AllType): type is TypeModel => {
  return isClassDeclaration(type) || isInterfaceDeclaration(type);
};

export const hasHeritageType = (type: TypeModel, ...names: string[]) => {
  return names.some((name) => !!getHeritageType(type, name));
};

export const getHeritageType = (type: TypeModel, name: string) => {
  return type.heritage?.find((reference) => {
    const { namespace } = reference;

    const typeName = getReferenceName(reference);

    if (namespace) {
      return name === `${namespace}.${typeName}`;
    }

    return name === typeName;
  });
};

export const getModelMembers = (type: TypeModel, heritage?: boolean, reflection?: ReflectionTypes) => {
  const membersMap = new Map<string, MemberType>();
  const modelCache = new WeakSet<TypeModel>();

  const collectMembers = (model: TypeModel, inherited: boolean) => {
    if (modelCache.has(model)) {
      return;
    }

    modelCache.add(model);

    if (heritage) {
      model.heritage?.forEach((base) => {
        if (reflection) {
          const declaration = reflection[base.path];

          if (declaration && isModelDeclaration(declaration)) {
            collectMembers(declaration, true);
          }
        }

        base.members?.forEach((member) => {
          if (!member.modifiers?.abstract) {
            membersMap.set(member.name, { ...member, inherited: true });
          }
        });
      });
    }

    model.members?.forEach((member) => {
      if (!member.modifiers?.abstract) {
        membersMap.set(member.name, { ...member, inherited });
      }
    });
  };

  collectMembers(type, false);

  return [...membersMap.values()];
};
