import type { EntryState, EntryStates } from '@ez4/state';
import type { LinkedVariables } from '@ez4/project/library';
import type { LogGroupState } from '@ez4/aws-logs';
import type { RoleState } from '@ez4/aws-identity';
import type { AuthorizerFunctionParameters } from './types';

import { createFunction } from '@ez4/aws-function';
import { hashObject } from '@ez4/utils';
import { LogLevel } from '@ez4/project';

import { bundleApiFunction, getBundleTemplateFile } from './bundler';

const HANDLER_NAME = 'authorizerEntrypoint';

export const createAuthorizerFunction = <E extends EntryState>(
  state: EntryStates<E>,
  roleState: RoleState,
  logGroupState: LogGroupState,
  parameters: AuthorizerFunctionParameters
) => {
  const { authorizer, listener, variables, debug, references, architecture, preferences } = parameters;
  const { headersSchema, parametersSchema, querySchema } = parameters;

  return createFunction(state, roleState, logGroupState, {
    handlerName: HANDLER_NAME,
    sourceFiles: [authorizer.sourceFile],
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
    vpc: parameters.vpc,
    getFunctionVariables: () => {
      return variables.reduce<LinkedVariables>((variables, current) => ({ ...variables, ...current }), {});
    },
    getFunctionBundle: (context) => {
      return bundleApiFunction(HANDLER_NAME, parameters, [...context.getDependencies(), ...context.getConnections()]);
    },
    getFunctionFiles: () => {
      return [
        authorizer.sourceFile,
        getBundleTemplateFile(),
        ...authorizer.dependencies,
        ...(listener ? [listener.sourceFile] : []),
        ...(parameters.entrypointFile ? [parameters.entrypointFile] : [])
      ];
    },
    getFunctionHash: () => {
      return hashObject({
        references,
        architecture,
        headersSchema,
        parametersSchema,
        querySchema,
        preferences,
        listener,
        debug
      });
    }
  });
};
