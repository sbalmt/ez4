import type { AllType, ModelProperty, ReflectionTypes, TypeModel, TypeObject } from '@ez4/reflection';
import type { MemberType } from '@ez4/common/library';
import type { Incomplete } from '@ez4/utils';
import type { BucketEvent } from './types';

import {
  InvalidServicePropertyError,
  isModelDeclaration,
  getLinkedVariablesObject,
  getObjectMembers,
  getModelMembers,
  getReferenceType,
  getPropertyNumber,
  getPropertyString,
  getPropertyStringList,
  getPropertyStringListIn,
  getPropertyBoolean,
  getServiceListener,
  getServiceMiddlewares,
  getServiceArchitecture,
  getServiceLogLevel,
  getServiceRuntime,
  hasHeritageType,
  getPropertyTuple
} from '@ez4/common/library';

import { isModelProperty, isTypeObject, isTypeReference } from '@ez4/reflection';
import { isObjectWith } from '@ez4/utils';

import { IncompleteEventError, IncorrectEventTypeError, InvalidEventTypeError, InvalidEventsTypeError } from '../errors/event';
import { BucketEventType } from '../types/event';
import { getEventHandlerMetadata } from './handler';

export const isBucketEventDeclaration = (type: TypeModel) => {
  return hasHeritageType(type, 'Bucket.Event');
};

export const getBucketEventsMetadata = (member: ModelProperty, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  const eventItems = getPropertyTuple(member, reflection);
  const resultList: BucketEvent[] = [];

  if (!eventItems) {
    errorList.push(new InvalidEventsTypeError(parent.file));
    return resultList;
  }

  for (const event of eventItems) {
    const result = getBucketEventMetadata(event, parent, reflection, errorList);

    if (result) {
      resultList.push(result);
    }
  }

  return resultList;
};

const getBucketEventMetadata = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  if (!isTypeReference(type)) {
    return getTypeEvent(type, parent, reflection, errorList);
  }

  const declaration = getReferenceType(type, reflection);

  return getTypeEvent(declaration, parent, reflection, errorList);
};

const isCompleteEvent = (type: Incomplete<BucketEvent>): type is BucketEvent => {
  return isObjectWith(type, ['path', 'handler']) && !!type.path;
};

const getTypeEvent = (type: AllType, parent: TypeModel, reflection: ReflectionTypes, errorList: Error[]) => {
  if (isTypeObject(type)) {
    return getTypeFromMembers(type, parent, getObjectMembers(type), reflection, errorList);
  }

  if (!isModelDeclaration(type)) {
    errorList.push(new InvalidEventTypeError(parent.file));
    return undefined;
  }

  if (!isBucketEventDeclaration(type)) {
    errorList.push(new IncorrectEventTypeError(type.name, type.file));
    return undefined;
  }

  return getTypeFromMembers(type, parent, getModelMembers(type), reflection, errorList);
};

const getTypeFromMembers = (
  type: TypeObject | TypeModel,
  parent: TypeModel,
  members: MemberType[],
  reflection: ReflectionTypes,
  errorList: Error[]
) => {
  const event: Incomplete<BucketEvent> = {};
  const properties = new Set(['handler']);

  for (const member of members) {
    if (!isModelProperty(member) || member.inherited) {
      continue;
    }

    switch (member.name) {
      default: {
        errorList.push(new InvalidServicePropertyError(parent.name, member.name, type.file));
        break;
      }

      case 'path': {
        event.path = getPropertyString(member);
        break;
      }

      case 'triggers': {
        event.triggers = getPropertyStringListIn(member, [BucketEventType.Create, BucketEventType.Delete]);
        break;
      }

      case 'handler': {
        event.handler = getEventHandlerMetadata(member.value, errorList, type.file ?? parent.file);
        break;
      }

      case 'memory':
      case 'timeout':
      case 'logRetention': {
        event[member.name] = getPropertyNumber(member);
        break;
      }

      case 'logLevel': {
        event[member.name] = getServiceLogLevel(member);
        break;
      }

      case 'architecture': {
        event[member.name] = getServiceArchitecture(member);
        break;
      }

      case 'runtime': {
        event[member.name] = getServiceRuntime(member);
        break;
      }

      case 'vpc':
      case 'debug': {
        event[member.name] = getPropertyBoolean(member);
        break;
      }

      case 'files': {
        event[member.name] = getPropertyStringList(member);
        break;
      }

      case 'listener': {
        event.listener = getServiceListener(member.value, errorList);
        break;
      }

      case 'middlewares': {
        event.middlewares = getServiceMiddlewares(member, reflection, errorList);
        break;
      }

      case 'variables': {
        event.variables = getLinkedVariablesObject(member, errorList);
        break;
      }
    }
  }

  if (!isCompleteEvent(event)) {
    errorList.push(new IncompleteEventError([...properties], type.file));
    return undefined;
  }

  return event;
};
