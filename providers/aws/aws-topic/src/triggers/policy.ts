import type { DeployOptions, PolicyResourceEvent } from '@ez4/project/library';

import { createExecutionPolicy } from '@ez4/aws-function';
import { createPolicy, tryGetPolicy } from '@ez4/aws-identity';
import { ImportType, ServiceType } from '@ez4/topic/library';
import { getServiceName } from '@ez4/project/library';

import { hasTopicLambdaSubscriptions } from './utils';
import { getPolicyDocument } from '../utils/policy';

export const prepareExecutionPolicy = async (event: PolicyResourceEvent) => {
  const { state, serviceType, services, options } = event;

  if (serviceType !== ServiceType && serviceType !== ImportType) {
    return null;
  }

  const policyPrefix = getServiceName('', options);
  const policyName = `${policyPrefix}-topic-policy`;

  const prefixList = [policyPrefix, ...getPolicyPrefixList(options)];

  const policy =
    tryGetPolicy(state, policyName) ??
    createPolicy(state, {
      tags: options.tags,
      policyDocument: await getPolicyDocument(prefixList),
      policyName
    });

  if (hasTopicLambdaSubscriptions(services)) {
    return [policy, await createExecutionPolicy(state, options)];
  }

  return [policy];
};

const getPolicyPrefixList = (options: DeployOptions) => {
  return Object.values(options.imports ?? {})
    .filter(({ deployDisabled }) => !deployDisabled)
    .map((importOptions) => getServiceName('', importOptions));
};
