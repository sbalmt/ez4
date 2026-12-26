import type { DeployOptions, EventContext } from '@ez4/project/library';
import type { CdnService, CdnOrigin } from '@ez4/distribution/library';
import type { EntryStates } from '@ez4/state';
import type { DistributionAdditionalOrigin, DistributionDefaultOrigin } from '../distribution/types';

import { isCdnBucketOrigin } from '@ez4/distribution/library';
import { getBucketDomain, getBucketState } from '@ez4/aws-bucket';
import { getServiceName } from '@ez4/project/library';
import { OriginProtocol } from '@ez4/distribution';

import { DistributionServiceName } from '../distribution/types';
import { createCachePolicy } from '../cache/service';
import { getManagedOriginId, getOriginPolicyId } from '../origin/utils';
import { getCachePolicyId, tryGetCachePolicyState } from '../cache/utils';
import { getCachePolicyName } from './utils';

export const getDefaultOriginCache = (state: EntryStates, service: CdnService, options: DeployOptions, context: EventContext) => {
  const originId = getManagedOriginId('default');

  const { defaultOrigin } = service;

  return getOriginCache<DistributionDefaultOrigin>(state, service, originId, defaultOrigin, options, context);
};

export const getAdditionalOriginCache = (state: EntryStates, service: CdnService, options: DeployOptions, context: EventContext) => {
  const { origins = [] } = service;

  return origins.map((origin, index) => {
    const originId = getManagedOriginId(`origin:${index + 1}`);

    return getOriginCache<DistributionAdditionalOrigin>(state, service, originId, origin, options, context);
  });
};

const getOriginCache = <T extends DistributionDefaultOrigin | DistributionAdditionalOrigin>(
  state: EntryStates,
  service: CdnService,
  id: string,
  origin: CdnOrigin,
  options: DeployOptions,
  context: EventContext
) => {
  const { location, path, cache } = origin;

  const policyName = getCachePolicyName(service, origin, options);

  let cacheState = tryGetCachePolicyState(context, policyName, options);

  if (!cacheState) {
    cacheState = createCachePolicy(state, {
      description: service.labels?.summary ?? service.labels?.description,
      compress: cache?.compress ?? true,
      defaultTTL: cache?.ttl ?? 86400,
      maxTTL: cache?.maxTTL ?? 31536000,
      minTTL: cache?.minTTL ?? 0,
      policyName,
      cacheKeys: {
        headers: cache?.headers,
        cookies: cache?.cookies,
        queries: cache?.queries
      }
    });

    context.setServiceState(policyName, options, cacheState);
  }

  const isBucket = isCdnBucketOrigin(origin);

  const originData = isBucket
    ? {
        domain: getServiceName(origin.bucket, options)
      }
    : {
        http: origin.protocol === OriginProtocol.Http,
        headers: origin.headers,
        domain: origin.domain,
        port: origin.port
      };

  const originCache = {
    ...originData,
    rewrite: !!origin.rewrite?.length,
    location,
    path,
    id,
    getDistributionOrigin: async (stepContext) => {
      const originPolicyId = getOriginPolicyId(DistributionServiceName, cacheState.entryId, stepContext);
      const cachePolicyId = getCachePolicyId(DistributionServiceName, cacheState.entryId, stepContext);

      if (isBucket) {
        const bucketState = getBucketState(context, origin.bucket, options);
        const bucketName = bucketState.parameters.bucketName;
        const bucketDomain = await getBucketDomain(bucketName);

        return {
          domain: bucketDomain,
          originPolicyId,
          cachePolicyId
        };
      }

      return {
        domain: origin.domain,
        originPolicyId,
        cachePolicyId
      };
    }
  } as T;

  return {
    origin: originCache,
    state: cacheState
  };
};
