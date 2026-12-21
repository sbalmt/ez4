import type { DeployOptions, EventContext } from '@ez4/project/library';
import type { QueueService, QueueImport } from '@ez4/queue/library';
import type { EntryStates } from '@ez4/state';
import type { QueueState } from '../queue/types';

import { isLinkedContextVpcRequired, linkServiceContext } from '@ez4/project/library';
import { getFunctionState, tryGetFunctionState } from '@ez4/aws-function';
import { isRoleState } from '@ez4/aws-identity';
import { createLogGroup } from '@ez4/aws-logs';
import { arrayUnique } from '@ez4/utils';

import { createMapping } from '../mapping/service';
import { createQueueFunction } from '../mapping/function/service';
import { getFunctionName, getInternalName, getMaxWaitForBatchSize } from './utils';
import { RoleMissingError } from './errors';
import { Defaults } from './defaults';

export const prepareSubscriptions = (
  state: EntryStates,
  service: QueueService | QueueImport,
  queueState: QueueState,
  options: DeployOptions,
  context: EventContext
) => {
  if (!context.role || !isRoleState(context.role)) {
    throw new RoleMissingError();
  }

  const { deadLetter, backoff, subscriptions } = service;

  for (const subscription of subscriptions) {
    const { handler, listener, middlewares = [] } = subscription;

    const internalName = getInternalName(service, handler.name);

    let handlerState = tryGetFunctionState(context, internalName, options);

    if (!handlerState) {
      const { defaults, release, tags } = options;

      const subscriptionName = getFunctionName(service, handler.name, options);

      const dependencies = arrayUnique([
        ...context.getDependencyFiles(handler.file),
        ...middlewares.flatMap(({ file }) => context.getDependencyFiles(file)),
        ...(listener ? context.getDependencyFiles(listener.file) : [])
      ]);

      const {
        runtime = defaults?.runtime ?? Defaults.Runtime,
        architecture = defaults?.architecture ?? Defaults.Architecture,
        logRetention = defaults?.logRetention ?? Defaults.LogRetention,
        logLevel = defaults?.logLevel ?? Defaults.LogLevel,
        memory = defaults?.memory ?? Defaults.Memory,
        debug = options.debug,
        files,
        vpc
      } = subscription;

      const logGroupState = createLogGroup(state, {
        dependencies: [queueState.entryId],
        groupName: subscriptionName,
        retention: logRetention,
        tags
      });

      const references = handler.references
        ? arrayUnique(handler.references, ...middlewares.map(({ references }) => references), listener?.references)
        : undefined;

      handlerState = createQueueFunction(state, context.role, logGroupState, {
        functionName: subscriptionName,
        messageSchema: service.schema,
        description: handler.summary ?? handler.description,
        variables: [options.variables, service.variables, subscription.variables],
        timeout: service.timeout ?? Defaults.Timeout,
        dependencies: [queueState.entryId],
        workspacePath: options.workspacePath,
        entrypointFile: options.bundle?.entrypointFile,
        projectPrefix: options.prefix,
        projectBranch: options.branchName,
        projectName: options.projectName,
        context: service.context,
        backoff: {
          attempts: deadLetter?.maxAttempts ?? Defaults.MaxAttempts,
          minDelay: backoff?.minDelay ?? Defaults.MinBackoff,
          maxDelay: backoff?.maxDelay ?? Defaults.MaxBackoff
        },
        handler: {
          sourceFile: handler.file,
          functionName: handler.name,
          module: handler.module,
          dependencies
        },
        middlewares: middlewares.map((middleware) => ({
          functionName: middleware.name,
          sourceFile: middleware.file,
          module: middleware.module
        })),
        listener: listener && {
          functionName: listener.name,
          sourceFile: listener.file,
          module: listener.module
        },
        references,
        architecture,
        logLevel,
        runtime,
        release,
        memory,
        files,
        debug,
        tags,
        vpc
      });

      context.setServiceState(internalName, options, handlerState);
    }

    const { batch = Defaults.Batch, concurrency } = subscription;
    const { fifoMode } = service;

    createMapping(state, queueState, handlerState, {
      fromService: internalName,
      concurrency,
      batch: {
        ...(!fifoMode && { maxWait: getMaxWaitForBatchSize(batch) }),
        size: batch
      }
    });
  }
};

export const connectSubscriptions = (
  state: EntryStates,
  service: QueueService | QueueImport,
  options: DeployOptions,
  context: EventContext
) => {
  if (!context.role || !isRoleState(context.role)) {
    throw new RoleMissingError();
  }

  for (const { handler } of service.subscriptions) {
    const internalName = getInternalName(service, handler.name);
    const handlerState = getFunctionState(context, internalName, options);

    linkServiceContext(state, handlerState.entryId, service.context);

    if (!handlerState.parameters.vpc) {
      handlerState.parameters.vpc = isLinkedContextVpcRequired(service.context);
    }
  }
};
