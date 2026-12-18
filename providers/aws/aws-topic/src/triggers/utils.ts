import type { TopicService, TopicImport } from '@ez4/topic/library';
import type { DeployOptions, ServiceMetadata } from '@ez4/project/library';

import { isTopicImport, isTopicService, TopicSubscriptionType } from '@ez4/topic/library';
import { getServiceName } from '@ez4/project/library';
import { hashObject, toKebabCase } from '@ez4/utils';

export const getInternalName = (service: TopicService | TopicImport, suffixName: string) => {
  return `${toKebabCase(service.name)}-${toKebabCase(suffixName)}`;
};

export const getTopicVersionId = (service: TopicService | TopicImport) => {
  return hashObject(service.schema);
};

export const getFunctionName = (service: TopicService | TopicImport, handlerName: string, options: DeployOptions) => {
  return `${getServiceName(service, options)}-${toKebabCase(handlerName)}`;
};

export const hasTopicLambdaSubscriptions = (services: ServiceMetadata[]) => {
  return services.some((service) => {
    return (
      (isTopicService(service) || isTopicImport(service)) && service.subscriptions.some(({ type }) => type === TopicSubscriptionType.Lambda)
    );
  });
};
