import type { EntryState } from '@ez4/state';
import type { AuthorizerEntrypoint, AuthorizerFunctionParameters } from './types';

import { join } from 'node:path';

import { getFunctionBundle } from '@ez4/aws-function';
import { getDefinitionsObject } from '@ez4/project/library';
import { pickObject } from '@ez4/utils';

import { AuthorizerServiceName } from '../types';

// __MODULE_PATH is defined by the package bundler.
declare const __MODULE_PATH: string;

export const getBundleTemplateFile = () => {
  return join(__MODULE_PATH, '../lib/authorizer.ts');
};

export const bundleApiFunction = (exportName: string, parameters: AuthorizerFunctionParameters, connections: EntryState[]) => {
  const {
    authorizer,
    listener,
    functionName,
    headersSchema,
    parametersSchema,
    querySchema,
    preferences,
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

  const handlers: [AuthorizerEntrypoint] = [authorizer];

  const projectVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_HEADERS_SCHEMA: headersSchema ? JSON.stringify(headersSchema) : 'undefined',
    __EZ4_PARAMETERS_SCHEMA: parametersSchema ? JSON.stringify(parametersSchema) : 'undefined',
    __EZ4_QUERY_SCHEMA: querySchema ? JSON.stringify(querySchema) : 'undefined',
    __EZ4_PREFERENCES: preferences ? JSON.stringify(preferences) : 'undefined'
  };

  return getFunctionBundle(AuthorizerServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(),
    bundleFile: authorizer.sourceFile,
    resourceName: functionName,
    filePrefix: 'auth',
    workspacePath,
    entrypointFile,
    exportName,
    projectPrefix,
    projectBranch,
    projectVersion,
    projectName,
    define,
    handlers,
    listener,
    debug
  });
};
