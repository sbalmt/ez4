import type { PolicyResourceEvent } from '@ez4/project/library';
import { createPolicy, tryGetPolicy } from '@ez4/aws-identity';
import { getServiceName } from '@ez4/project/library';
import { ServiceType } from '@ez4/vault/library';

import { getPolicyDocument } from '../utils/policy';

export const prepareExecutionPolicy = async ({ state, serviceType, options }: PolicyResourceEvent) => {
  if (serviceType !== ServiceType) {
    return null;
  }

  const prefixes = Object.values({ options, ...options.imports }).map((entry) => getServiceName('', entry));
  const policyName = `${prefixes[0]}-parameters-policy`;

  const policy =
    tryGetPolicy(state, policyName) ??
    createPolicy(state, {
      tags: options.tags,
      policyDocument: await getPolicyDocument(prefixes),
      policyName
    });

  return [policy];
};
