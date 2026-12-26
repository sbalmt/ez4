import type { ServiceFactories, ServiceReferences } from './types/service';
import type { FunctionCallback } from './types/function';
import type { ModuleInvoker } from './types/module';

import { parentPort } from 'node:worker_threads';

import { captureOutput } from './worker/output';
import { invokeHandler } from './worker/handler';
import { resolveReply, rejectReply } from './worker/event';
import { notifyError, notifyData } from './worker/notifier';
import { loadLocalFunction, loadLocalService } from './worker/loader';
import { WorkerNotInitializedError, WorkerUnavailableError } from './errors/worker';
import { UnexpectedSignalError } from './errors/signal';
import { WorkerSignal } from './types/signal';
import { getLazyContext } from './process/context';
import { deserialize } from './utils/data';

const hostWorker = parentPort;
const references: ServiceReferences = {};
const services: ServiceFactories = {};

let invoker: ModuleInvoker;
let handler: FunctionCallback | undefined;
let listener: FunctionCallback | undefined;
let middlewares: FunctionCallback[] = [];

let timeout: number;

if (!hostWorker) {
  throw new WorkerUnavailableError();
}

captureOutput(hostWorker, false, process.stdout);
captureOutput(hostWorker, true, process.stderr);

hostWorker.on('message', async (message: string) => {
  try {
    const signal = deserialize(message);

    switch (signal.signal) {
      case WorkerSignal.Start: {
        const { workspacePath } = signal;

        Object.assign(references, signal.references);

        for (const identifier in signal.services) {
          const service = signal.services[identifier];

          services[identifier] = await loadLocalService(hostWorker, services, service, workspacePath);
        }

        [invoker, listener, handler, ...middlewares] = await Promise.all([
          loadLocalService<ModuleInvoker>(hostWorker, services, signal.invoker, workspacePath),
          signal.listener && loadLocalFunction(signal.listener, workspacePath),
          loadLocalFunction(signal.handler, workspacePath),
          ...(signal.middlewares ?? []).map((entrypoint) => loadLocalFunction(entrypoint, workspacePath))
        ]);

        timeout = signal.timeout * 1000;

        notifyData(hostWorker, undefined);

        break;
      }

      case WorkerSignal.Invoke: {
        if (!handler) {
          throw new WorkerNotInitializedError();
        }

        const context = getLazyContext(services, references);

        await invokeHandler(hostWorker, handler, middlewares, listener, invoker, context, signal.request, timeout);

        break;
      }

      case WorkerSignal.Data: {
        if (signal.id) {
          resolveReply(signal.id, signal.response);
        }

        break;
      }

      case WorkerSignal.Error: {
        if (signal.id) {
          rejectReply(signal.id, signal.error);
        }

        break;
      }

      default: {
        throw new UnexpectedSignalError(signal.signal);
      }
    }
  } catch (error) {
    notifyError(hostWorker, error);
  }
});
