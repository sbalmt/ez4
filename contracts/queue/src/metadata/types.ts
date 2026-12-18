import type { FunctionSignature, ServiceListener, ServiceMiddleware } from '@ez4/common/library';
import type { LinkedVariables, ServiceMetadata } from '@ez4/project/library';
import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { ObjectSchema, UnionSchema } from '@ez4/schema';
import type { Service } from '@ez4/common';

import { createServiceMetadata } from '@ez4/project/library';

export const ServiceType = '@ez4/queue';
export const ImportType = '@ez4/import:queue';

export type QueueService = Omit<ServiceMetadata, 'variables' | 'services'> &
  Required<Pick<ServiceMetadata, 'variables' | 'services'>> & {
    type: typeof ServiceType;
    name: string;
    file?: string;
    description?: string;
    schema: QueueMessageSchema;
    subscriptions: QueueSubscription[];
    tags?: Service.Tags;
    fifoMode?: QueueFifoMode;
    fairMode?: QueueFairMode;
    deadLetter?: QueueDeadLetter;
    backoff?: QueueBackoff;
    timeout?: number;
    retention?: number;
    polling?: number;
    delay?: number;
  };

export type QueueImport = Omit<ServiceMetadata, 'variables' | 'services'> &
  Required<Pick<ServiceMetadata, 'variables' | 'services'>> & {
    type: typeof ImportType;
    name: string;
    file?: string;
    reference: string;
    project: string;
    schema: QueueMessageSchema;
    subscriptions: QueueSubscription[];
    description?: string;
    fifoMode?: QueueFifoMode;
    fairMode?: QueueFairMode;
    deadLetter?: QueueDeadLetter;
    backoff?: QueueBackoff;
    timeout?: number;
  };

export type QueueMessageSchema = ObjectSchema | UnionSchema;

export type QueueSubscriptionHandler = FunctionSignature;

export type QueueDeadLetter = {
  maxAttempts: number;
  retention?: number;
  service?: string;
};

export type QueueFifoMode = {
  uniqueId?: string;
  groupId: string;
};

export type QueueFairMode = {
  groupId: string;
};

export type QueueBackoff = {
  minDelay?: number;
  maxDelay: number;
};

export type QueueSubscription = {
  handler: QueueSubscriptionHandler;
  middlewares?: ServiceMiddleware[];
  listener?: ServiceListener;
  variables?: LinkedVariables;
  architecture?: ArchitectureType;
  runtime?: RuntimeType;
  logRetention?: number;
  logLevel?: LogLevel;
  concurrency?: number;
  batch?: number;
  memory?: number;
  files?: string[];
  debug?: boolean;
  vpc?: boolean;
};

export const isQueueService = (service: ServiceMetadata): service is QueueService => {
  return service.type === ServiceType;
};

export const createQueueService = (name: string, file?: string, description?: string) => {
  return {
    ...createServiceMetadata<QueueService>(ServiceType, name),
    ...(description && { description }),
    ...(file && { file }),
    variables: {},
    services: {}
  };
};

export const isQueueImport = (service: ServiceMetadata): service is QueueImport => {
  return service.type === ImportType;
};

export const createQueueImport = (name: string, file?: string, description?: string) => {
  return {
    ...createServiceMetadata<QueueImport>(ImportType, name),
    ...(description && { description }),
    ...(file && { file }),
    variables: {},
    services: {}
  };
};
