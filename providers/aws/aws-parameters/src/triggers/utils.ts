import type { DeployOptions } from '@ez4/project/library';
import type { VaultService } from '@ez4/vault/library';

import { getServiceName } from '@ez4/project/library';
import { toKebabCase } from '@ez4/utils';

export const getParameterName = (service: VaultService, secret: string, options: DeployOptions) => {
  return `${getServiceName(service, options)}/${toKebabCase(secret)}`;
};
