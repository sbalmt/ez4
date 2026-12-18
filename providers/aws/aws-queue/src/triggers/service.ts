import type { ConnectResourceEvent, DeployOptions, EventContext, PrepareResourceEvent, ServiceEvent } from '@ez4/project/library';
import type { QueueService } from '@ez4/queue/library';
import type { EntryStates } from '@ez4/state';

import { isQueueService } from '@ez4/queue/library';

import { createQueue } from '../queue/service';
import { getQueueState } from '../queue/utils';
import { connectSubscriptions, prepareSubscriptions } from './subscription';
import { getDeadLetterQueueName, getQueueName } from './utils';
import { prepareLinkedClient } from './client';
import { Defaults } from './defaults';

export const prepareLinkedServices = (event: ServiceEvent) => {
  const { service, options, context } = event;

  if (isQueueService(service)) {
    return prepareLinkedClient(context, service, options);
  }

  return null;
};

export const prepareServices = (event: PrepareResourceEvent) => {
  const { state, service, options, context } = event;

  if (!isQueueService(service)) {
    return false;
  }

  const { fifoMode, retention = Defaults.Retention, timeout = Defaults.Timeout, polling, delay } = service;

  const queueDeadLetter = getDeadLetterQueue(state, service, options);

  const queueState = createQueue(state, queueDeadLetter, {
    queueName: getQueueName(service, options),
    deadLetter: service.deadLetter,
    fifoMode: !!fifoMode,
    retention,
    polling,
    timeout,
    delay,
    tags: {
      ...service.tags,
      ...options.tags
    }
  });

  context.setServiceState(service, options, queueState);

  prepareSubscriptions(state, service, queueState, options, context);

  return true;
};

export const connectServices = (event: ConnectResourceEvent) => {
  const { state, service, options, context } = event;

  if (isQueueService(service)) {
    connectDeadLetterQueue(service, options, context);
    connectSubscriptions(state, service, options, context);
  }
};

const getDeadLetterQueue = (state: EntryStates, service: QueueService, options: DeployOptions) => {
  const { fifoMode, deadLetter } = service;

  if (!deadLetter || deadLetter.service) {
    return undefined;
  }

  const { retention = Defaults.Retention } = deadLetter;

  const queueState = createQueue(state, undefined, {
    queueName: getDeadLetterQueueName(service, options),
    timeout: Defaults.Timeout,
    fifoMode: !!fifoMode,
    tags: options.tags,
    retention
  });

  return queueState;
};

const connectDeadLetterQueue = (service: QueueService, options: DeployOptions, context: EventContext) => {
  const deadLetterService = service.deadLetter?.service;

  if (deadLetterService) {
    const sourceState = getQueueState(context, service.name, options);
    const targetState = getQueueState(context, deadLetterService, options);

    if (!sourceState.dependencies.includes(targetState.entryId)) {
      sourceState.dependencies.push(targetState.entryId);
    }
  }
};
