import type { OperationLogLine } from '@ez4/aws-common';
import type { StepContext, StepHandler } from '@ez4/state';
import type { QueueState, QueueResult, QueueParameters } from './types';
import type { CreateRequest, DeadLetter, UpdateRequest } from './client';

import { applyTagUpdates, CorruptedResourceError, OperationLogger, ReplaceResourceError } from '@ez4/aws-common';
import { deepCompare, deepEqual } from '@ez4/utils';

import { fetchQueue, createQueue, deleteQueue, isQueueEmpty, tagQueue, untagQueue, updateQueue } from './client';
import { QueueServiceName } from './types';
import { getQueueArn } from './utils';

type GeneralUpdateParameters = CreateRequest & UpdateRequest;

export const getQueueHandler = (): StepHandler<QueueState> => ({
  equals: equalsResource,
  create: createResource,
  replace: replaceResource,
  preview: previewResource,
  deletable: deletableResource,
  update: updateResource,
  rollout: rolloutResource,
  cleanup: cleanupResource,
  delete: deleteResource
});

const equalsResource = (candidate: QueueState, current: QueueState) => {
  return !!candidate.result && candidate.result.queueUrl === current.result?.queueUrl;
};

const previewResource = (candidate: QueueState, current: QueueState) => {
  const target = { ...candidate.parameters, dependencies: candidate.dependencies };
  const source = { ...current.parameters, dependencies: current.dependencies };

  const changes = deepCompare(target, source);

  if (!changes.counts) {
    return undefined;
  }

  return {
    ...changes,
    name: target.queueName
  };
};

const replaceResource = async (candidate: QueueState, current: QueueState, context: StepContext) => {
  if (current.result) {
    throw new ReplaceResourceError(QueueServiceName, candidate.entryId, current.entryId);
  }

  return createResource(candidate, context);
};

const createResource = (candidate: QueueState, context: StepContext): Promise<QueueResult> => {
  const { deadLetter, ...parameters } = candidate.parameters;

  return OperationLogger.logExecution(QueueServiceName, parameters.queueName, 'creation', async (logger) => {
    const deadLetterArn = deadLetter && getQueueArn(QueueServiceName, 'dead-letter', context);

    const request = {
      ...parameters,
      ...(deadLetterArn && {
        deadLetter: {
          ...deadLetter,
          targetQueueArn: deadLetterArn
        }
      })
    };

    if (parameters.import) {
      const { queueUrl } = await fetchQueue(logger, parameters.queueName);

      await updateQueue(logger, queueUrl, request);

      return {
        deadLetterArn,
        queueUrl
      };
    }

    const { queueUrl } = await createQueue(logger, request);

    return {
      deadLetterArn,
      queueUrl
    };
  });
};

const updateResource = (candidate: QueueState, current: QueueState, context: StepContext) => {
  const { result, parameters } = candidate;
  const { queueName } = parameters;

  return OperationLogger.logExecution(QueueServiceName, queueName, 'updates', async (logger) => {
    if (!result) {
      throw new CorruptedResourceError(QueueServiceName, queueName);
    }

    const { deadLetter: newDeadLetter, ...newParameters } = candidate.parameters;
    const { deadLetter: oldDeadLetter, ...oldParameters } = current.parameters;

    const newDeadLetterArn = newDeadLetter && getQueueArn(QueueServiceName, 'dead-letter', context);
    const oldDeadLetterArn = oldDeadLetter && current.result?.deadLetterArn;

    const newRequest = {
      ...newParameters,
      ...(newDeadLetterArn && {
        deadLetter: {
          ...newDeadLetter,
          targetQueueArn: newDeadLetterArn
        } as DeadLetter
      })
    };

    const oldRequest = {
      ...oldParameters,
      ...(oldDeadLetterArn && {
        deadLetter: {
          ...oldDeadLetter,
          targetQueueArn: oldDeadLetterArn
        }
      })
    };

    await checkGeneralUpdates(logger, result.queueUrl, newRequest, oldRequest);
    await checkTagUpdates(logger, result.queueUrl, parameters, current.parameters);

    return {
      ...result,
      deadLetterArn: newDeadLetterArn
    };
  });
};

const rolloutResource = () => {
  return undefined;
};

const cleanupResource = () => {
  return undefined;
};

const deletableResource = async (current: QueueState, context: StepContext) => {
  const { result, parameters } = current;

  return context.force || !!parameters.import || !result || (await isQueueEmpty(result.queueUrl));
};

const deleteResource = async (current: QueueState, context: StepContext) => {
  const { result, parameters } = current;
  const { queueName } = parameters;

  if (result && !parameters.import) {
    return OperationLogger.logExecution(QueueServiceName, queueName, 'deletion', async (logger) => {
      const deletable = await context.canDelete(current);

      if (!deletable) {
        context.addWarning(`Queue '${queueName}' still has messages; deletion may occur next time`);
        return;
      }

      await deleteQueue(logger, result.queueUrl);
    });
  }
};

const checkGeneralUpdates = async (
  logger: OperationLogLine,
  queueUrl: string,
  candidate: GeneralUpdateParameters,
  current: GeneralUpdateParameters
) => {
  const hasChanges = !deepEqual(candidate, current, {
    exclude: {
      queueName: true,
      tags: true
    }
  });

  if (hasChanges) {
    await updateQueue(logger, queueUrl, candidate);
  }
};

const checkTagUpdates = async (logger: OperationLogLine, queueUrl: string, candidate: QueueParameters, current: QueueParameters) => {
  await applyTagUpdates(
    candidate.tags,
    current.tags,
    (tags) => tagQueue(logger, queueUrl, tags),
    (tags) => untagQueue(logger, queueUrl, tags)
  );
};
