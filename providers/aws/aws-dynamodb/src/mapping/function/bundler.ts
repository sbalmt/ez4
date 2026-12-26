import type { EntryState } from '@ez4/state';
import type { StreamEntrypoint, StreamFunctionParameters } from './types';

import { join } from 'node:path';

import { getFunctionBundle, MappingServiceName } from '@ez4/aws-function';
import { getDefinitionsObject } from '@ez4/project/library';
import { pickObject } from '@ez4/utils';

// __MODULE_PATH is defined by the package bundler.
declare const __MODULE_PATH: string;

export const getBundleTemplateFile = () => {
  return join(__MODULE_PATH, '../lib/stream.ts');
};

export const bundleStreamFunction = (exportName: string, parameters: StreamFunctionParameters, connections: EntryState[]) => {
  const {
    handler,
    middlewares,
    listener,
    functionName,
    tableSchema,
    references,
    context,
    debug,
    workspacePath,
    entrypointFile,
    projectPrefix,
    projectBranch,
    projectName,
    release
  } = parameters;

  const handlers: [StreamEntrypoint] = [handler];

  const projectVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_SCHEMA: tableSchema ? JSON.stringify(tableSchema) : 'undefined'
  };

  return getFunctionBundle(MappingServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(),
    bundleFile: handler.sourceFile,
    resourceName: functionName,
    filePrefix: 'db',
    workspacePath,
    entrypointFile,
    exportName,
    projectPrefix,
    projectBranch,
    projectVersion,
    projectName,
    define,
    handlers,
    middlewares,
    listener,
    debug
  });
};
