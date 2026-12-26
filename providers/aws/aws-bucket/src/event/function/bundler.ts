import type { EntryState } from '@ez4/state';
import type { BucketEventEntrypoint, BucketEventFunctionParameters } from './types';

import { join } from 'node:path';

import { getFunctionBundle, MappingServiceName } from '@ez4/aws-function';
import { getDefinitionsObject } from '@ez4/project/library';
import { pickObject } from '@ez4/utils';

// __MODULE_PATH is defined by the package bundler.
declare const __MODULE_PATH: string;

export const getBundleTemplateFile = () => {
  return join(__MODULE_PATH, '../lib/event.ts');
};

export const bundleBucketEventFunction = (exportName: string, parameters: BucketEventFunctionParameters, connections: EntryState[]) => {
  const {
    handler,
    middlewares,
    listener,
    functionName,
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

  const handlers: [BucketEventEntrypoint] = [handler];
  const define = getDefinitionsObject(connections);

  const projectVersion = release?.version;

  return getFunctionBundle(MappingServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(),
    bundleFile: handler.sourceFile,
    resourceName: functionName,
    filePrefix: 's3',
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
