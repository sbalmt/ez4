import type { QueueImport, QueueService } from '@ez4/queue/library';
import type { CommonOptions, ServiceMetadata } from '@ez4/project/library';

import { isQueueImport, isQueueService } from '@ez4/queue/library';
import { getServiceName } from '@ez4/project/library';
import { hashObject, toKebabCase } from '@ez4/utils';

export const getMaxWaitForBatchSize = (batchSize: number) => {
  return Math.min(Math.round(batchSize / 21), 10);
};

export const getQueueName = (service: QueueService | QueueImport, options: CommonOptions) => {
  return getServiceName(isQueueImport(service) ? service.reference : service, options);
};

export const getQueueVersionId = (service: QueueService | QueueImport) => {
  return hashObject(service.schema);
};

export const getDeadLetterQueueName = (service: QueueService, options: CommonOptions) => {
  return `${getServiceName(service, options)}-deadletter`;
};

export const getInternalName = (service: QueueService | QueueImport, suffixName: string) => {
  return `${toKebabCase(service.name)}-${toKebabCase(suffixName)}`;
};

export const getFunctionName = (service: QueueService | QueueImport, handlerName: string, options: CommonOptions) => {
  return `${getServiceName(service, options)}-${toKebabCase(handlerName)}`;
};

export const hasQueueLambdaSubscriptions = (services: ServiceMetadata[]) => {
  return services.some((service) => {
    return (isQueueService(service) || isQueueImport(service)) && service.subscriptions.length > 0;
  });
};
