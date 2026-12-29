import type { EntryState, EntryStates } from '@ez4/state';
import type { LinkedVariables } from '@ez4/project/library';
import type { LogGroupState } from '@ez4/aws-logs';
import type { RoleState } from '@ez4/aws-identity';
import type { BucketEventFunctionParameters } from './types';

import { createFunction } from '@ez4/aws-function';
import { hashObject } from '@ez4/utils';
import { LogLevel } from '@ez4/project';

import { bundleBucketEventFunction, getBundleTemplateFile } from './bundler';

const HANDLER_NAME = 's3EventEntrypoint';

export const createBucketEventFunction = <E extends EntryState>(
  state: EntryStates<E>,
  roleState: RoleState,
  logGroupState: LogGroupState,
  parameters: BucketEventFunctionParameters
) => {
  const { handler, listener, middlewares = [], variables, debug, references, architecture } = parameters;

  return createFunction(state, roleState, logGroupState, {
    handlerName: HANDLER_NAME,
    sourceFiles: [handler.sourceFile],
    dependencies: parameters.dependencies,
    functionName: parameters.functionName,
    description: parameters.description,
    workspacePath: parameters.workspacePath,
    entrypointFile: parameters.entrypointFile,
    projectPrefix: parameters.projectPrefix,
    projectBranch: parameters.projectBranch,
    projectName: parameters.projectName,
    logLevel: debug ? LogLevel.Debug : parameters.logLevel,
    architecture: parameters.architecture,
    runtime: parameters.runtime,
    release: parameters.release,
    timeout: parameters.timeout,
    memory: parameters.memory,
    files: parameters.files,
    tags: parameters.tags,
    getFunctionVariables: () => {
      return variables.reduce<LinkedVariables>((variables, current) => ({ ...variables, ...current }), {});
    },
    getFunctionBundle: (context) => {
      return bundleBucketEventFunction(HANDLER_NAME, parameters, [...context.getDependencies(), ...context.getConnections()]);
    },
    getFunctionFiles: () => {
      return [
        handler.sourceFile,
        getBundleTemplateFile(),
        ...handler.dependencies,
        ...middlewares.map(({ sourceFile }) => sourceFile),
        ...(listener ? [listener.sourceFile] : []),
        ...(parameters.entrypointFile ? [parameters.entrypointFile] : [])
      ];
    },
    getFunctionHash: () => {
      return hashObject({
        references,
        architecture,
        middlewares,
        listener,
        debug
      });
    }
  });
};
