import type { DeclarationLabels } from '@ez4/common/library';
import type { ServiceMetadata } from '@ez4/project/library';

import { createServiceMetadata } from '@ez4/project/library';

export const ServiceType = '@ez4/email';

export type EmailService = Omit<ServiceMetadata, 'variables' | 'services'> &
  Required<Pick<ServiceMetadata, 'variables' | 'services'>> & {
    type: typeof ServiceType;
    file?: string;
    labels?: DeclarationLabels;
    domain: string;
  };

export const isEmailService = (service: ServiceMetadata): service is EmailService => {
  return service.type === ServiceType;
};

export const createEmailService = (name: string, file?: string, labels?: DeclarationLabels) => {
  return {
    ...createServiceMetadata<EmailService>(ServiceType, name, labels),
    ...(file && { file }),
    variables: {},
    services: {}
  };
};
