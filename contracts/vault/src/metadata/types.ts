import type { ServiceMetadata } from '@ez4/project/library';
import type { Service } from '@ez4/common';
import type { SecretType } from '../types/secrets';
import type { VaultSecrets } from '../services/secrets';

import { createServiceMetadata } from '@ez4/project/library';

export const ServiceType = '@ez4/vault';

export type VaultSecret = {
  type: SecretType;
  value: string;
  ttl?: number;
};

export type VaultService = Omit<ServiceMetadata, 'variables' | 'services'> &
  Required<Pick<ServiceMetadata, 'variables' | 'services'>> & {
    type: typeof ServiceType;
    file?: string;
    description?: string;
    secrets: VaultSecrets;
    tags?: Service.Tags;
  };

export const isVaultService = (service: ServiceMetadata): service is VaultService => {
  return service.type === ServiceType;
};

export const createVaultService = (name: string, file?: string, description?: string) => {
  return {
    ...createServiceMetadata<VaultService>(ServiceType, name),
    ...(description && { description }),
    ...(file && { file }),
    variables: {},
    services: {}
  };
};
