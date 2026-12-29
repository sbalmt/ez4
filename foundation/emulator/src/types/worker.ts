import type { AnyObject } from '@ez4/utils';
import type { AnyServiceDescriptor, ServiceDescriptors, ServiceReferences } from './service';
import type { WorkerErrorHandler } from './error';

export type WorkerInstance = {
  initialize: () => Promise<void>;
  invoke: (request: AnyObject) => Promise<unknown>;
  terminate: () => Promise<void>;
};

export type WorkerEnvironment = {
  variables?: Record<string, string>;
  timeout: number;
  memory: number;
};

export type WorkerEntrypoint = {
  module?: string;
  file: string;
  name: string;
};

export type WorkerOptions = {
  workspacePath?: string;
  environment: WorkerEnvironment;
  services?: ServiceDescriptors;
  references?: ServiceReferences;
  invoker: AnyServiceDescriptor;
  errors?: WorkerErrorHandler;
  listener?: WorkerEntrypoint;
  middlewares?: WorkerEntrypoint[];
  handler: WorkerEntrypoint;
};
