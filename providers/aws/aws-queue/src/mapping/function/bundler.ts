import type { EntryState } from '@ez4/state';
import type { QueueEntrypoint, QueueFunctionParameters } from './types';

import { join } from 'node:path';

import { getFunctionBundle, MappingServiceName } from '@ez4/aws-function';
import { getDefinitionsObject } from '@ez4/project/library';
import { pickObject } from '@ez4/utils';

// __MODULE_PATH is defined by the package bundler.
declare const __MODULE_PATH: string;

export const getBundleTemplateFile = () => {
  return join(__MODULE_PATH, '../lib/message.ts');
};

export type BundleQueueFunctionParameters = QueueFunctionParameters;

export const bundleQueueFunction = (exportName: string, parameters: BundleQueueFunctionParameters, connections: EntryState[]) => {
  const {
    handler,
    middlewares,
    listener,
    functionName,
    messageSchema,
    backoff,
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

  const handlers: [QueueEntrypoint] = [handler];

  const projectVersion = release?.version;

  const define = {
    ...getDefinitionsObject(connections),
    __EZ4_SCHEMA: messageSchema ? JSON.stringify(messageSchema) : 'undefined',
    __EZ4_MAX_ATTEMPTS: `${backoff.attempts}`,
    __EZ4_MIN_BACKOFF: `${backoff.minDelay}`,
    __EZ4_MAX_BACKOFF: `${backoff.maxDelay}`
  };

  return getFunctionBundle(MappingServiceName, {
    context: context && references ? pickObject(context, references) : context,
    templateFile: getBundleTemplateFile(),
    bundleFile: handler.sourceFile,
    resourceName: functionName,
    filePrefix: 'sqs',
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
