import type { DeclarationLabels } from '@ez4/common/library';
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
    labels?: DeclarationLabels;
    secrets: VaultSecrets;
    tags?: Service.Tags;
  };

export const isVaultService = (service: ServiceMetadata): service is VaultService => {
  return service.type === ServiceType;
};

export const createVaultService = (name: string, file?: string, labels?: DeclarationLabels) => {
  return {
    ...createServiceMetadata<VaultService>(ServiceType, name, labels),
    ...(file && { file }),
    variables: {},
    services: {}
  };
};
