import type { EntryState, EntryStates, StepContext } from '@ez4/state';
import type { FunctionState } from '@ez4/aws-function';
import type { QueueState } from '@ez4/aws-queue';
import type { TopicState } from '../topic/types';
import type { SubscriptionParameters, SubscriptionState } from './types';

import { createPermission, getFunctionAliasArn, getPermission, isFunctionState } from '@ez4/aws-function';
import { attachQueuePolicy, getQueueArn, isQueueState } from '@ez4/aws-queue';
import { getAccountId, getRegion } from '@ez4/aws-identity';
import { attachEntry } from '@ez4/state';
import { hashData } from '@ez4/utils';

import { getTopicArn } from '../topic/utils';
import { TopicServiceName } from '../topic/types';
import { buildTopicArn } from '../utils/policy';
import { SubscriptionServiceName, SubscriptionServiceType } from './types';

export const createSubscription = <E extends EntryState>(
  state: EntryStates<E>,
  topicState: TopicState,
  endpointState: FunctionState | QueueState,
  parameters: Pick<SubscriptionParameters, 'fromService'>
) => {
  const topicName = topicState.parameters.topicName;

  const dependencies = [topicState.entryId, endpointState.entryId];

  if (isFunctionState(endpointState)) {
    const permissionState =
      getPermission(state, topicState, endpointState) ??
      createPermission(state, topicState, endpointState, {
        fromService: parameters.fromService,
        getPermission: async () => {
          const [region, account] = await Promise.all([getRegion(), getAccountId()]);

          return {
            sourceArn: buildTopicArn(topicName, region, account),
            principal: 'sns.amazonaws.com'
          };
        }
      });

    dependencies.push(permissionState.entryId);
  }

  if (isQueueState(endpointState)) {
    const policyState = attachQueuePolicy(state, endpointState, topicState, {
      fromService: parameters.fromService,
      toService: topicName,
      policyGetters: [
        async () => {
          const [region, account] = await Promise.all([getRegion(), getAccountId()]);

          return {
            principal: 'sns.amazonaws.com',
            sourceArn: buildTopicArn(topicName, region, account)
          };
        }
      ]
    });

    dependencies.push(policyState.entryId);
  }

  const subscriptionId = hashData(SubscriptionServiceType, topicState.entryId, endpointState.entryId);

  return attachEntry<E | SubscriptionState, SubscriptionState>(state, {
    type: SubscriptionServiceType,
    entryId: subscriptionId,
    entryName: parameters.fromService,
    dependencies,
    parameters: {
      ...parameters,
      getTopicArn: (context: StepContext) => {
        return getTopicArn(TopicServiceName, subscriptionId, context);
      },
      getEndpoint: (context: StepContext) => {
        if (isFunctionState(endpointState)) {
          return getFunctionAliasArn(SubscriptionServiceName, subscriptionId, context);
        }

        return getQueueArn(SubscriptionServiceName, subscriptionId, context);
      }
    }
  });
};
