import type { HttpRoute, HttpService, McpRoute, WsConnection, WsService } from '@ez4/gateway/library';
import type { DeployOptions, EventContext } from '@ez4/project/library';
import type { EntryStates } from '@ez4/state';
import type { ObjectSchema } from '@ez4/schema';
import type { GatewayState } from '../gateway/types';

import { arrayUnique, deepMerge } from '@ez4/utils';
import { tryGetFunctionState } from '@ez4/aws-function';
import { getContextReferences } from '@ez4/project/library';
import { isHttpService } from '@ez4/gateway/library';
import { isRoleState } from '@ez4/aws-identity';
import { createLogGroup } from '@ez4/aws-logs';

import { Defaults } from '../utils/defaults';
import { getAuthorizer, createAuthorizer } from '../authorizer/service';
import { createAuthorizerFunction } from '../authorizer/function/service';
import { getFunctionName, getInternalName } from './utils/name';
import { RoleMissingError } from './errors';

export const getAuthorizerFunction = (
  state: EntryStates,
  service: HttpService | WsService,
  gatewayState: GatewayState,
  target: HttpRoute | McpRoute | WsConnection,
  options: DeployOptions,
  context: EventContext
) => {
  if (!target.authorizer) {
    return undefined;
  }

  if (!context.role || !isRoleState(context.role)) {
    throw new RoleMissingError();
  }

  const defaults = deepMerge(options.defaults ?? {}, service.defaults ?? {});

  const {
    runtime = defaults.runtime ?? Defaults.Runtime,
    architecture = defaults.architecture ?? Defaults.Architecture,
    logRetention = defaults.logRetention ?? Defaults.LogRetention,
    logLevel = defaults.logLevel ?? Defaults.LogLevel,
    timeout = defaults.timeout ?? Defaults.Timeout,
    memory = defaults.memory ?? Defaults.Memory,
    debug = defaults.debug ?? options.debug,
    listener = defaults.listener,
    authorizer,
    files,
    vpc
  } = target;

  const internalName = getInternalName(service, authorizer.name);
  const authorizerName = getFunctionName(service, authorizer, options);

  let authorizerState = tryGetFunctionState(context, internalName, options);

  const { provider, request } = authorizer;

  if (!authorizerState) {
    const dependencies = arrayUnique([
      ...context.getDependencyFiles(authorizer.file),
      ...(listener ? context.getDependencyFiles(listener.file) : [])
    ]);

    const logGroupState = createLogGroup(state, {
      dependencies: [gatewayState.entryId],
      groupName: authorizerName,
      retention: logRetention,
      tags: options.tags
    });

    const references = getContextReferences(authorizer, listener) ?? (provider?.services && Object.keys(provider.services));

    authorizerState = createAuthorizerFunction(state, context.role, logGroupState, {
      functionName: authorizerName,
      headersSchema: request?.headers,
      parametersSchema: request?.parameters,
      querySchema: request?.query,
      description: authorizer.labels?.summary ?? authorizer.labels?.description,
      variables: [options.variables, service.variables],
      timeout: Math.max(5, timeout - 1),
      workspacePath: options.workspacePath,
      entrypointFile: options.bundle?.entrypointFile,
      projectPrefix: options.prefix,
      projectBranch: options.branchName,
      projectName: options.projectName,
      context: service.context,
      release: options.release,
      tags: options.tags,
      references,
      architecture,
      logLevel,
      runtime,
      memory,
      files,
      debug,
      vpc,
      preferences: {
        ...service.defaults?.preferences,
        ...target.preferences
      },
      authorizer: {
        sourceFile: authorizer.file,
        functionName: authorizer.name,
        module: authorizer.module,
        dependencies
      },
      listener: listener && {
        functionName: listener.name,
        sourceFile: listener.file,
        module: listener.module
      }
    });

    context.setServiceState(internalName, options, authorizerState);
  }

  const getPriorVariables = authorizerState.parameters.getFunctionVariables;

  authorizerState.parameters.getFunctionVariables = () => {
    return {
      ...getPriorVariables(),
      ...target.variables,
      ...provider?.variables
    };
  };

  return (
    getAuthorizer(state, gatewayState, authorizerState) ??
    createAuthorizer(state, gatewayState, authorizerState, {
      name: authorizerName,
      headerNames: getIdentitySources(request?.headers),
      queryNames: getIdentitySources(request?.query),
      ...(isHttpService(service) && {
        cacheTTL: service.cache?.authorizerTTL
      })
    })
  );
};

const getIdentitySources = (schema: ObjectSchema | undefined | null) => {
  if (schema) {
    return Object.keys(schema.properties);
  }

  return undefined;
};
