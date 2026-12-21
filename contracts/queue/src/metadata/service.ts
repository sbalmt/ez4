import type { AllType, ReflectionTypes, TypeClass, TypeModel } from '@ez4/reflection';
import type { Incomplete } from '@ez4/utils';
import type { QueueService } from './types';

import {
  DuplicateServiceError,
  InvalidServicePropertyError,
  isExternalDeclaration,
  isClassDeclaration,
  getLinkedServicesObject,
  getLinkedVariablesObject,
  getDeclarationDescription,
  getModelMembers,
  getPropertyNumber,
  getServiceTags,
  hasHeritageType
} from '@ez4/common/library';

import { isModelProperty } from '@ez4/reflection';
import { hasSchemaProperty } from '@ez4/schema';
import { isObjectWith } from '@ez4/utils';

import { createQueueService } from './types';
import { IncompleteServiceError } from '../errors/service';
import { IncorrectDeadLetterModeError, InvalidDeadLetterReferenceError, InvalidDeadLetterServiceError } from '../errors/deadletter';
import { IncorrectFifoModePropertyError } from '../errors/fifomode';
import { IncorrectFairModePropertyError } from '../errors/fairmode';
import { attachValidatorLinkedServices } from './utils/validator';
import { getQueueSubscriptionsMetadata } from './subscription';
import { getQueueDeadLetterMetadata } from './deadletter';
import { getQueueFifoModeMetadata } from './fifomode';
import { getQueueFairModeMetadata } from './fairmode';
import { getQueueBackoffMetadata } from './backoff';
import { getQueueMessageMetadata } from './message';

export const isQueueServiceDeclaration = (type: AllType): type is TypeClass => {
  return isClassDeclaration(type) && hasHeritageType(type, 'Queue.Service', 'Queue.Ordered', 'Queue.Unordered');
};

export const getQueueServicesMetadata = (reflection: ReflectionTypes, workspacePath?: string) => {
  const allServices: Record<string, QueueService> = {};
  const errorList: Error[] = [];

  for (const identity in reflection) {
    const declaration = reflection[identity];

    if (!isQueueServiceDeclaration(declaration) || isExternalDeclaration(declaration, workspacePath)) {
      continue;
    }

    const { file: fileName } = declaration;

    const service = createQueueService(declaration.name, fileName, getDeclarationDescription(declaration));
    const properties = new Set(['schema', 'subscriptions']);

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

        case 'client':
          break;

        case 'schema': {
          if ((service.schema = getQueueMessageMetadata(member.value, declaration, reflection, errorList))) {
            properties.delete(member.name);
          }
          break;
        }

        case 'fifoMode': {
          if (!member.inherited) {
            service.fifoMode = getQueueFifoModeMetadata(member.value, declaration, reflection, errorList);
          }
          break;
        }

        case 'fairMode': {
          if (!member.inherited) {
            service.fairMode = getQueueFairModeMetadata(member.value, declaration, reflection, errorList);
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

        case 'timeout':
        case 'retention':
        case 'polling':
        case 'delay': {
          if (!member.inherited) {
            service[member.name] = getPropertyNumber(member);
          }
          break;
        }

        case 'subscriptions': {
          if (!member.inherited && (service.subscriptions = getQueueSubscriptionsMetadata(member, declaration, reflection, errorList))) {
            properties.delete(member.name);
          }
          break;
        }

        case 'variables': {
          if (!member.inherited) {
            service.variables = getLinkedVariablesObject(member, errorList);
          }
          break;
        }

        case 'tags': {
          if (!member.inherited) {
            service.tags = getServiceTags(member);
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

    const validationErrors = validateModeProperties(declaration, service);

    if (validationErrors.length) {
      errorList.push(...validationErrors);
      continue;
    }

    if (allServices[declaration.name]) {
      errorList.push(new DuplicateServiceError(declaration.name, fileName));
      continue;
    }

    attachValidatorLinkedServices(service.schema, service.services, service.subscriptions, reflection, workspacePath);

    allServices[declaration.name] = service;
  }

  validateDeadLetterServices(allServices, errorList);

  return {
    services: allServices,
    errors: errorList
  };
};

const isCompleteService = (type: Incomplete<QueueService>): type is QueueService => {
  return isObjectWith(type, ['schema', 'subscriptions', 'variables', 'services']);
};

const validateModeProperties = (parent: TypeModel, service: QueueService) => {
  const { fifoMode, fairMode } = service;

  if (fairMode && !hasSchemaProperty(service.schema, fairMode.groupId)) {
    return [new IncorrectFairModePropertyError([fairMode.groupId], parent.file)];
  }

  if (fifoMode) {
    const properties = [fifoMode.groupId, fifoMode.uniqueId].filter((property): property is string => {
      return !!property && !hasSchemaProperty(service.schema, property);
    });

    if (properties.length) {
      return [new IncorrectFifoModePropertyError(properties, parent.file)];
    }
  }

  return [];
};

const validateDeadLetterServices = (services: Record<string, QueueService>, errorList: Error[]) => {
  for (const name in services) {
    const service = services[name];
    const reference = service.deadLetter?.service;

    if (!reference) {
      continue;
    }

    if (reference === service.name) {
      errorList.push(new InvalidDeadLetterReferenceError(service.file));
      continue;
    }

    const target = services[reference];

    if (!target) {
      errorList.push(new InvalidDeadLetterServiceError(reference, service.file));
      continue;
    }

    if (!!service.fifoMode !== !!target.fifoMode) {
      errorList.push(new IncorrectDeadLetterModeError(service.name, service.file));
      continue;
    }
  }
};
