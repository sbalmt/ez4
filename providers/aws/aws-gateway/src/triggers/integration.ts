import type { HttpRoute, HttpService, McpRoute, WsService, WsConnection, WsMessage } from '@ez4/gateway/library';
import type { DeployOptions, EventContext } from '@ez4/project/library';
import type { EntryStates } from '@ez4/state';
import type { GatewayState } from '../gateway/types';

import { tryGetFunctionState } from '@ez4/aws-function';
import { getContextReferences } from '@ez4/project/library';
import { arrayUnique, deepMerge, isAnyObject } from '@ez4/utils';
import { isRoleState } from '@ez4/aws-identity';
import { createLogGroup } from '@ez4/aws-logs';

import { Defaults } from '../utils/defaults';
import { IntegrationFunctionType } from '../integration/function/types';
import { createIntegrationFunction } from '../integration/function/service';
import { getIntegration, createIntegration } from '../integration/service';
import { getFunctionName, getInternalName, getMcpFunctionName, getMcpInternalName } from './utils/name';
import { RoleMissingError } from './errors';

export const getIntegrationRequestFunction = (
  state: EntryStates,
  service: HttpService | WsService,
  gatewayState: GatewayState,
  target: HttpRoute,
  options: DeployOptions,
  context: EventContext
) => {
  return getIntegrationFunction(state, service, gatewayState, target, IntegrationFunctionType.HttpRequest, options, context);
};

export const getIntegrationMcpRequestFunction = (
  state: EntryStates,
  service: HttpService,
  gatewayState: GatewayState,
  target: McpRoute,
  options: DeployOptions,
  context: EventContext
) => {
  if (!context.role || !isRoleState(context.role)) {
    throw new RoleMissingError();
  }

  const [firstTool, ...otherTools] = target.tools;

  if (!firstTool) {
    throw new Error(`MCP route ${target.path} has no tools.`);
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
    middlewares = [],
    listener = defaults.listener,
    files,
    vpc
  } = target;

  const internalName = getMcpInternalName(service, target);
  const integrationName = getMcpFunctionName(service, target, options);
  let handlerState = tryGetFunctionState(context, internalName, options);

  if (!handlerState) {
    const { release, tags } = options;

    const allMiddlewares = [...(defaults.middlewares ?? []), ...middlewares];
    const allHandlers = target.tools.map(({ handler }) => handler);
    const allProviderServices = target.tools.flatMap(({ handler }) => Object.keys(handler.provider?.services ?? {}));

    const references = arrayUnique([
      ...allHandlers.flatMap((handler) => getContextReferences(handler, ...allMiddlewares, listener) ?? []),
      ...allProviderServices
    ]);

    const logGroupState = createLogGroup(state, {
      dependencies: [gatewayState.entryId],
      groupName: integrationName,
      retention: logRetention,
      tags
    });

    const toEntrypoint = (handler: typeof firstTool.handler) => {
      return {
        sourceFile: handler.file,
        functionName: handler.name,
        dependencies: context.getDependencyFiles(handler.file),
        module: handler.module
      };
    };

    handlerState = createIntegrationFunction(state, context.role, logGroupState, {
      type: IntegrationFunctionType.McpRequest,
      functionName: integrationName,
      description: service.labels.description ?? service.labels.summary,
      variables: [options.variables, service.variables, target.variables],
      timeout: Math.max(5, timeout - 1),
      context: service.context,
      permissions: target.permissions,
      mcpErrors: target.mcpErrors,
      dependencies: [gatewayState.entryId],
      workspacePath: options.workspacePath,
      entrypointFile: options.bundle?.entrypointFile,
      projectPrefix: options.prefix,
      projectBranch: options.branchName,
      projectName: options.projectName,
      release,
      architecture,
      logLevel,
      runtime,
      memory,
      files,
      debug,
      tags,
      vpc,
      handlers: [toEntrypoint(firstTool.handler), ...otherTools.map(({ handler }) => toEntrypoint(handler))],
      middlewares: allMiddlewares.map((middleware) => ({
        functionName: middleware.name,
        sourceFile: middleware.file,
        module: middleware.module
      })),
      listener: listener && {
        functionName: listener.name,
        sourceFile: listener.file,
        module: listener.module
      },
      preferences: {
        ...defaults.preferences,
        ...target.preferences
      },
      references,
      mcpInfo: {
        name: service.name,
        title: target.labels?.title ?? service.labels?.title ?? service.displayName,
        description: target.labels?.description ?? target.labels?.summary ?? service.labels?.description ?? service.labels?.summary,
        instructions: target.labels?.instructions ?? service.labels?.instructions
      },
      mcpTools: target.tools.map(({ name, handler, labels, permissions = [] }) => ({
        name: name ?? handler.name,
        title: labels?.title ?? handler.labels.title,
        description: labels?.description ?? labels?.summary ?? handler.labels.description ?? handler.labels.summary,
        arguments: handler.request.arguments,
        identity: handler.request.identity,
        output: handler.response.schema,
        permissions
      }))
    });

    context.setServiceState(internalName, options, handlerState);
  }

  const getPriorVariables = handlerState.parameters.getFunctionVariables;

  handlerState.parameters.getFunctionVariables = () => {
    return target.tools.reduce(
      (variables, { handler }) => ({
        ...variables,
        ...handler.provider?.variables
      }),
      getPriorVariables()
    );
  };

  return (
    getIntegration(state, gatewayState, handlerState) ??
    createIntegration(state, gatewayState, handlerState, {
      description: service.labels.description ?? service.labels.summary,
      timeout: handlerState.parameters.timeout,
      fromService: integrationName
    })
  );
};

export const getIntegrationConnectionFunction = (
  state: EntryStates,
  service: HttpService | WsService,
  gatewayState: GatewayState,
  target: WsConnection,
  options: DeployOptions,
  context: EventContext
) => {
  return getIntegrationFunction(state, service, gatewayState, target, IntegrationFunctionType.WsConnection, options, context);
};

export const getIntegrationMessageFunction = (
  state: EntryStates,
  service: HttpService | WsService,
  gatewayState: GatewayState,
  target: WsMessage,
  options: DeployOptions,
  context: EventContext
) => {
  return getIntegrationFunction(state, service, gatewayState, target, IntegrationFunctionType.WsMessage, options, context);
};

const getIntegrationFunction = (
  state: EntryStates,
  service: HttpService | WsService,
  gatewayState: GatewayState,
  target: HttpRoute | WsConnection | WsMessage,
  type: IntegrationFunctionType,
  options: DeployOptions,
  context: EventContext
) => {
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
    handler,
    middlewares = [],
    listener = defaults.listener,
    files,
    vpc
  } = target;

  const provider = 'provider' in handler ? handler.provider : undefined;

  const { request, response } = handler;

  const internalName = getInternalName(service, handler.name);
  const integrationName = getFunctionName(service, handler, options);

  let handlerState = tryGetFunctionState(context, internalName, options);

  if (!handlerState) {
    const { release, tags } = options;

    const allMiddlewares = [...(defaults.middlewares ?? []), ...middlewares];

    const dependencies = arrayUnique([
      ...context.getDependencyFiles(handler.file),
      ...allMiddlewares.flatMap(({ file }) => context.getDependencyFiles(file)),
      ...(listener ? context.getDependencyFiles(listener.file) : [])
    ]);

    const logGroupState = createLogGroup(state, {
      dependencies: [gatewayState.entryId],
      groupName: integrationName,
      retention: logRetention,
      tags
    });

    const references = getContextReferences(handler, ...allMiddlewares, listener) ?? (provider?.services && Object.keys(provider.services));

    handlerState = createIntegrationFunction(state, context.role, logGroupState, {
      functionName: integrationName,
      description: handler.labels.description ?? handler.labels.summary,
      ...(request && {
        ...('headers' in request && { headersSchema: request.headers }),
        ...('query' in request && { querySchema: request.query }),
        ...('identity' in request && { identitySchema: request.identity }),
        ...('parameters' in request && { parametersSchema: request.parameters }),
        bodySchema: request.body
      }),
      responseSchema: response?.body,
      timeout: Math.max(5, timeout - 1),
      variables: [options.variables, service.variables],
      context: service.context,
      permissions: 'permissions' in target ? target.permissions : undefined,
      dependencies: [gatewayState.entryId],
      workspacePath: options.workspacePath,
      entrypointFile: options.bundle?.entrypointFile,
      projectPrefix: options.prefix,
      projectBranch: options.branchName,
      projectName: options.projectName,
      errorsMap: {
        ...('httpErrors' in defaults && isAnyObject(defaults.httpErrors) && defaults.httpErrors),
        ...('httpErrors' in target && isAnyObject(target.httpErrors) && target.httpErrors)
      },
      handlers: [
        {
          sourceFile: handler.file,
          functionName: handler.name,
          module: handler.module,
          dependencies
        }
      ],
      middlewares: allMiddlewares.map((middleware) => ({
        functionName: middleware.name,
        sourceFile: middleware.file,
        module: middleware.module
      })),
      listener: listener && {
        functionName: listener.name,
        sourceFile: listener.file,
        module: listener.module
      },
      preferences: {
        ...defaults.preferences,
        ...target.preferences
      },
      references,
      architecture,
      logLevel,
      runtime,
      release,
      memory,
      type,
      files,
      debug,
      tags,
      vpc
    });

    context.setServiceState(internalName, options, handlerState);
  }

  const getPriorVariables = handlerState.parameters.getFunctionVariables;

  handlerState.parameters.getFunctionVariables = () => {
    return {
      ...getPriorVariables(),
      ...provider?.variables,
      ...target.variables
    };
  };

  return (
    getIntegration(state, gatewayState, handlerState) ??
    createIntegration(state, gatewayState, handlerState, {
      description: handler.labels.description ?? handler.labels.summary,
      timeout: handlerState.parameters.timeout,
      fromService: integrationName
    })
  );
};
