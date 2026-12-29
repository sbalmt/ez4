import type { AnyObject } from '@ez4/utils';
import type { WorkerInstance, WorkerOptions } from '../types/worker';

import { Worker } from 'node:worker_threads';

import { WorkerSignal } from '../types/signal';
import { dispatch } from '../process/dispatcher';
import { getServiceVariables } from './variables';

export const createWorker = (options: WorkerOptions): WorkerInstance => {
  const { workspacePath, environment, invoker, errors, handler, listener, middlewares, services = {}, references = {} } = options;

  const variables = getServiceVariables(handler.name, services);

  const worker = new Worker(new URL('./worker.mjs', import.meta.url), {
    resourceLimits: {
      maxOldGenerationSizeMb: environment.memory
    },
    env: {
      ...process.env,
      ...environment.variables,
      ...variables
    }
  });

  const initialize = async () => {
    await dispatch(
      worker,
      {
        signal: WorkerSignal.Start,
        workspacePath: workspacePath ?? process.cwd(),
        timeout: environment.timeout,
        services,
        references,
        listener,
        middlewares,
        handler,
        invoker
      },
      {
        errors
      }
    );
  };

  const terminate = async () => {
    await worker.terminate();
  };

  const invoke = (request: AnyObject) => {
    return dispatch(
      worker,
      {
        signal: WorkerSignal.Invoke,
        request
      },
      {
        errors
      }
    );
  };

  return {
    initialize,
    terminate,
    invoke
  };
};
