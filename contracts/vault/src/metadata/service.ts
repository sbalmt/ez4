import type { AllType, ReflectionTypes, TypeClass } from '@ez4/reflection';
import type { Incomplete } from '@ez4/utils';
import type { VaultService } from './types';

import {
  DuplicateServiceError,
  InvalidServicePropertyError,
  getDeclarationDescription,
  getModelMembers,
  getServiceTags,
  hasHeritageType,
  isClassDeclaration,
  isExternalDeclaration
} from '@ez4/common/library';

import { isModelProperty } from '@ez4/reflection';
import { isObjectWith } from '@ez4/utils';

import { IncompleteServiceError } from '../errors/service';
import { getVaultSecretsMetadata } from './secrets';
import { createVaultService } from './types';

export const isVaultServiceDeclaration = (type: AllType): type is TypeClass => {
  return isClassDeclaration(type) && hasHeritageType(type, 'Vault.Service');
};

export const getVaultServicesMetadata = (reflection: ReflectionTypes, workspacePath?: string) => {
  const allServices: Record<string, VaultService> = {};
  const errorList: Error[] = [];

  for (const identity in reflection) {
    const declaration = reflection[identity];

    if (!isVaultServiceDeclaration(declaration) || isExternalDeclaration(declaration, workspacePath)) {
      continue;
    }

    const { file: fileName } = declaration;

    const service = createVaultService(declaration.name, fileName, getDeclarationDescription(declaration));
    const properties = new Set(['secrets']);

    for (const member of getModelMembers(declaration)) {
      if (!isModelProperty(member)) {
        continue;
      }

      switch (member.name) {
        default: {
          errorList.push(new InvalidServicePropertyError(service.name, member.name, fileName));
          break;
        }

        case 'client':
        case 'options':
          break;

        case 'secrets': {
          if ((service.secrets = getVaultSecretsMetadata(declaration, member, reflection, errorList))) {
            properties.delete(member.name);
          }
          break;
        }

        case 'tags': {
          service.tags = getServiceTags(member);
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

    allServices[declaration.name] = service;
  }

  return {
    services: allServices,
    errors: errorList
  };
};

const isCompleteService = (service: Incomplete<VaultService>): service is VaultService => {
  return isObjectWith(service, ['secrets', 'variables', 'services']);
};
