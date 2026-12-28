import type { BundleFiles } from '@ez4/bundler';
import type { EntryState } from '@ez4/state';
import type { IntegrationFunctionParameters } from './types';

import { join } from 'node:path';

import { getFunctionBundle } from '@ez4/aws-function';
import { getDefinitionsObject } from '@ez4/project/library';
import { pickObject } from '@ez4/utils';

import { IntegrationServiceName } from '../types';
import { IntegrationFunctionType } from './types';

// __MODULE_PATH is defined by the package bundler.
declare const __MODULE_PATH: string;

const bundleTemplateFiles: Record<IntegrationFunctionType, string> = {
  [IntegrationFunctionType.HttpRequest]: 'http-request.ts',
  [IntegrationFunctionType.McpRequest]: 'mcp-request.ts',
  [IntegrationFunctionType.WsConnection]: 'ws-connection.ts',
  [IntegrationFunctionType.WsMessage]: 'ws-message.ts'
};

export const getBundleTemplateFile = (type: IntegrationFunctionType) => {
  return join(__MODULE_PATH, '../lib', bundleTemplateFiles[type]);
};

export type BundleFunction = (
  exportName: string,
  parameters: IntegrationFunctionParameters,
  connections: EntryState[]
) => Promise<BundleFiles>;

export const bundleRequestFunction = (exportName: string, parameters: IntegrationFunctionParameters, connections: EntryState[]) => {
  const {
    handlers,
    middlewares,
    listener,
    permissions,
    preferences,
    functionName,
    headersSchema,
    parametersSchema,
    querySchema,
    bodySchema,
    identitySchema,
    responseSchema,
    errorsMap,
    context,
    references,
    debug,
    workspacePath,
    entrypointFile,
    projectPrefix,
    projectBranch,
    projectName,
    release
  } = parameters;

  const releaseVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_HEADERS_SCHEMA: headersSchema ? JSON.stringify(headersSchema) : 'undefined',
    __EZ4_PARAMETERS_SCHEMA: parametersSchema ? JSON.stringify(parametersSchema) : 'undefined',
    __EZ4_QUERY_SCHEMA: querySchema ? JSON.stringify(querySchema) : 'undefined',
    __EZ4_IDENTITY_SCHEMA: identitySchema ? JSON.stringify(identitySchema) : 'undefined',
    __EZ4_BODY_SCHEMA: bodySchema ? JSON.stringify(bodySchema) : 'undefined',
    __EZ4_RESPONSE_SCHEMA: responseSchema ? JSON.stringify(responseSchema) : 'undefined',
    __EZ4_PERMISSIONS: permissions ? JSON.stringify(permissions) : 'undefined',
    __EZ4_PREFERENCES: preferences ? JSON.stringify(preferences) : 'undefined',
    __EZ4_ERRORS_MAP: errorsMap ? JSON.stringify(errorsMap) : 'undefined'
  };

  return getFunctionBundle(IntegrationServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(IntegrationFunctionType.HttpRequest),
    bundleFile: handlers[0].sourceFile,
    resourceName: functionName,
    filePrefix: 'api',
    workspacePath,
    entrypointFile,
    exportName,
    releaseVersion,
    projectPrefix,
    projectBranch,
    projectName,
    define,
    handlers,
    middlewares,
    listener,
    debug
  });
};

export const bundleConnectionFunction = (exportName: string, parameters: IntegrationFunctionParameters, connections: EntryState[]) => {
  const {
    handlers,
    middlewares,
    listener,
    preferences,
    functionName,
    headersSchema,
    querySchema,
    identitySchema,
    context,
    references,
    debug,
    workspacePath,
    entrypointFile,
    projectPrefix,
    projectBranch,
    projectName,
    release
  } = parameters;

  const releaseVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_HEADERS_SCHEMA: headersSchema ? JSON.stringify(headersSchema) : 'undefined',
    __EZ4_QUERY_SCHEMA: querySchema ? JSON.stringify(querySchema) : 'undefined',
    __EZ4_IDENTITY_SCHEMA: identitySchema ? JSON.stringify(identitySchema) : 'undefined',
    __EZ4_PREFERENCES: preferences ? JSON.stringify(preferences) : 'undefined'
  };

  return getFunctionBundle(IntegrationServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(IntegrationFunctionType.WsConnection),
    bundleFile: handlers[0].sourceFile,
    resourceName: functionName,
    filePrefix: 'api',
    workspacePath,
    entrypointFile,
    exportName,
    releaseVersion,
    projectPrefix,
    projectBranch,
    projectName,
    define,
    handlers,
    middlewares,
    listener,
    debug
  });
};

export const bundleMcpFunction = (exportName: string, parameters: IntegrationFunctionParameters, connections: EntryState[]) => {
  const {
    handlers,
    middlewares,
    listener,
    preferences,
    functionName,
    context,
    permissions,
    references,
    debug,
    workspacePath,
    entrypointFile,
    projectPrefix,
    projectBranch,
    projectName,
    release,
    mcpTools,
    mcpErrors,
    mcpInfo
  } = parameters;

  const releaseVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_MCP_INFO: JSON.stringify(mcpInfo),
    __EZ4_MCP_TOOLS: JSON.stringify(mcpTools ?? []),
    __EZ4_PERMISSIONS: permissions ? JSON.stringify(permissions) : 'undefined',
    __EZ4_PREFERENCES: preferences ? JSON.stringify(preferences) : 'undefined',
    __EZ4_ERRORS_MAP: mcpErrors ? JSON.stringify(mcpErrors) : 'undefined'
  };

  return getFunctionBundle(IntegrationServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(IntegrationFunctionType.McpRequest),
    bundleFile: getBundleTemplateFile(IntegrationFunctionType.McpRequest),
    resourceName: functionName,
    filePrefix: 'mcp',
    workspacePath,
    entrypointFile,
    exportName,
    releaseVersion,
    projectPrefix,
    projectBranch,
    projectName,
    define,
    handlers,
    middlewares,
    listener,
    debug
  });
};

export const bundleMessageFunction = (exportName: string, parameters: IntegrationFunctionParameters, connections: EntryState[]) => {
  const {
    handlers,
    middlewares,
    listener,
    preferences,
    functionName,
    bodySchema,
    identitySchema,
    responseSchema,
    context,
    references,
    debug,
    workspacePath,
    entrypointFile,
    projectPrefix,
    projectBranch,
    projectName,
    release
  } = parameters;

  const releaseVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_BODY_SCHEMA: bodySchema ? JSON.stringify(bodySchema) : 'undefined',
    __EZ4_IDENTITY_SCHEMA: identitySchema ? JSON.stringify(identitySchema) : 'undefined',
    __EZ4_RESPONSE_SCHEMA: responseSchema ? JSON.stringify(responseSchema) : 'undefined',
    __EZ4_PREFERENCES: preferences ? JSON.stringify(preferences) : 'undefined'
  };

  return getFunctionBundle(IntegrationServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(IntegrationFunctionType.WsMessage),
    bundleFile: handlers[0].sourceFile,
    resourceName: functionName,
    filePrefix: 'api',
    workspacePath,
    entrypointFile,
    exportName,
    releaseVersion,
    projectPrefix,
    projectBranch,
    projectName,
    define,
    handlers,
    middlewares,
    listener,
    debug
  });
};
