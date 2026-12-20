import type { AllType, ModelProperty, ReflectionTypes, TypeModel } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { Incomplete } from '@ez4/utils';
import type { VaultSecret } from './types';

import {
  InvalidServicePropertyError,
  getModelMembers,
  getObjectMembers,
  getPropertyNumber,
  getPropertyString,
  getPropertyStringIn,
  getReferenceType,
  hasHeritageType,
  isModelDeclaration
} from '@ez4/common/library';

import { isModelProperty, isTypeObject, isTypeReference } from '@ez4/reflection';
import { isObjectWith } from '@ez4/utils';

import { IncompleteSecretError, IncorrectSecretTypeError, InvalidSecretTypeError, InvalidSecretsTypeError } from '../errors/secret';
import { SecretType } from '../types/secrets';

export const isVaultSecretDeclaration = (type: AllType) => {
  return isModelDeclaration(type) && hasHeritageType(type, 'Vault.Secret');
};

export const getVaultSecretsMetadata = (parent: TypeModel, member: ModelProperty, reflection: ReflectionTypes, errorList: Error[]) => {
  const declaration = isTypeReference(member.value) ? getReferenceType(member.value, reflection) : member.value;

  if (isTypeObject(declaration)) {
    return getSecretsFromMembers(getObjectMembers(declaration), parent, reflection, errorList);
  }

  if (isModelDeclaration(declaration)) {
    return getSecretsFromMembers(getModelMembers(declaration, true, reflection), parent, reflection, errorList);
  }

  errorList.push(new InvalidSecretsTypeError(parent.file));

  return undefined;
};

const getSecretsFromMembers = (members: MemberType[], parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  const resultMap: Record<string, VaultSecret> = {};

  for (const secret of members) {
    if (!isModelProperty(secret)) {
      continue;
    }

    const result = getVaultSecret(secret, parent, reflection, errorList);

    if (result) {
      resultMap[secret.name] = result;
    }
  }

  return resultMap;
};

const getVaultSecret = (secret: ModelProperty, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  if (!isTypeReference(secret.value)) {
    return getSecretType(secret.value, parent, reflection, errorList);
  }

  const declaration = getReferenceType(secret.value, reflection);

  return getSecretType(declaration, parent, reflection, errorList);
};

const isCompleteSecret = (secret: Incomplete<VaultSecret>): secret is VaultSecret => {
  return isObjectWith(secret, ['type', 'value']) && secret.value.length > 0;
};

const getSecretType = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  if (isTypeObject(type)) {
    return getSecretFromMembers(getObjectMembers(type), parent, reflection, errorList);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidSecretTypeError(parent.file));
    return undefined;
  }

  if (!isVaultSecretDeclaration(type)) {
    errorList.push(new IncorrectSecretTypeError(type.name, type.file));
    return undefined;
  }

  return getSecretFromMembers(getModelMembers(type, true), parent, reflection, errorList);
};

const getSecretFromMembers = (members: MemberType[], parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  const secret: Incomplete<VaultSecret> = {};
  const properties = new Set(['type', 'value']);

  for (const property of members) {
    if (!isModelProperty(property)) {
      continue;
    }

    switch (property.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, property.name, parent.file));
        break;
      }

      case 'type': {
        if ((secret.type = getPropertyStringIn(property, [SecretType.Secure, SecretType.Raw], reflection))) {
          properties.delete(property.name);
        }
        break;
      }

      case 'value': {
        if ((secret.value = getPropertyString(property, reflection))) {
          properties.delete(property.name);
        }
        break;
      }

      case 'ttl': {
        secret.ttl = getPropertyNumber(property, reflection);
        break;
      }
    }
  }

  if (isCompleteSecret(secret)) {
    return secret;
  }

  errorList.push(new IncompleteSecretError([...properties], parent.file));

  return undefined;
};
