import type { AllType, ReflectionTypes, TypeClass } from '@ez4/reflection';
import type { Incomplete } from '@ez4/utils';
import type { QueueImport } from './types';

import {
  DuplicateServiceError,
  InvalidServicePropertyError,
  isExternalDeclaration,
  isClassDeclaration,
  getLinkedServicesObject,
  getLinkedVariablesObject,
  getDeclarationDescription,
  getModelMembers,
  getPropertyString,
  getReferenceName,
  getReferenceModel,
  getPropertyNumber,
  hasHeritageType
} from '@ez4/common/library';

import { isModelProperty, isTypeReference, isTypeUnion } from '@ez4/reflection';
import { isAnyNumber, isObjectWith } from '@ez4/utils';

import { IncompleteServiceError } from '../errors/service';
import { attachValidatorLinkedServices } from './utils/validator';
import { getQueueSubscriptionsMetadata } from './subscription';
import { getQueueDeadLetterMetadata } from './deadletter';
import { getQueueFifoModeMetadata } from './fifomode';
import { getQueueFairModeMetadata } from './fairmode';
import { getQueueBackoffMetadata } from './backoff';
import { getQueueMessageMetadata } from './message';
import { createQueueImport } from './types';

export const isQueueImportDeclaration = (type: AllType): type is TypeClass => {
  return isClassDeclaration(type) && hasHeritageType(type, 'Queue.Import');
};

export const getQueueImportsMetadata = (reflection: ReflectionTypes, workspacePath?: string) => {
  const queueImports: Record<string, QueueImport> = {};
  const errorList: Error[] = [];

  for (const identity in reflection) {
    const declaration = reflection[identity];

    if (!isQueueImportDeclaration(declaration) || isExternalDeclaration(declaration, workspacePath)) {
      continue;
    }

    const { file: fileName } = declaration;

    const service = createQueueImport(declaration.name, fileName, getDeclarationDescription(declaration));
    const properties = new Set(['project', 'reference', 'schema']);

    for (const member of getModelMembers(declaration, true)) {
      if (!isModelProperty(member)) {
        continue;
      }

      switch (member.name) {
        default: {
          if (!member.inherited) {
            errorList.push(new InvalidServicePropertyError(service.name, member.name, fileName));
          }
          break;
        }

        case 'reference': {
          if (member.inherited && isTypeReference(member.value)) {
            service.reference = getReferenceName(member.value);
            properties.delete(member.name);
          }
          break;
        }

        case 'project': {
          if (!member.inherited && (service.project = getPropertyString(member))) {
            properties.delete(member.name);
          }
          break;
        }

        case 'schema': {
          if (member.inherited && (service.schema = getQueueMessageMetadata(member.value, declaration, reflection, errorList))) {
            properties.delete(member.name);
          }
          break;
        }

        case 'fifoMode': {
          if (member.inherited) {
            const reference = getReferenceModel(member.value, reflection);

            if (reference && !isTypeUnion(reference)) {
              service.fifoMode = getQueueFifoModeMetadata(reference, declaration, reflection, errorList);
            }
          }
          break;
        }

        case 'fairMode': {
          if (member.inherited) {
            const reference = getReferenceModel(member.value, reflection);

            if (reference && !isTypeUnion(reference)) {
              service.fairMode = getQueueFairModeMetadata(reference, declaration, reflection, errorList);
            }
          }
          break;
        }

        case 'deadLetter': {
          if (!member.inherited) {
            service.deadLetter = getQueueDeadLetterMetadata(member.value, declaration, reflection, errorList, workspacePath);
          }
          break;
        }

        case 'backoff': {
          if (!member.inherited) {
            service.backoff = getQueueBackoffMetadata(member.value, declaration, reflection, errorList);
          }
          break;
        }

        case 'subscriptions': {
          if (!member.inherited) {
            service.subscriptions = getQueueSubscriptionsMetadata(member, declaration, reflection, errorList);
          } else {
            service.subscriptions = [];
          }
          break;
        }

        case 'timeout': {
          if (member.inherited) {
            const value = getPropertyNumber(member, reflection);

            if (isAnyNumber(value)) {
              service[member.name] = value;
            }
          }
          break;
        }

        case 'variables': {
          if (!member.inherited) {
            service.variables = getLinkedVariablesObject(member, errorList);
          }
          break;
        }

        case 'services': {
          if (!member.inherited) {
            service.services = getLinkedServicesObject(member, reflection, errorList, workspacePath);
          }
          break;
        }
      }
    }

    if (!isCompleteService(service)) {
      errorList.push(new IncompleteServiceError([...properties], fileName));
      continue;
    }

    if (queueImports[declaration.name]) {
      errorList.push(new DuplicateServiceError(declaration.name, fileName));
      continue;
    }

    attachValidatorLinkedServices(service.schema, service.services, service.subscriptions, reflection, workspacePath);

    queueImports[declaration.name] = service;
  }

  return {
    services: queueImports,
    errors: errorList
  };
};

const isCompleteService = (type: Incomplete<QueueImport>): type is QueueImport => {
  return isObjectWith(type, ['project', 'reference', 'schema', 'subscriptions', 'variables', 'services']);
};
