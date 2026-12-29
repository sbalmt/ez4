import type { Arn, OperationLogLine, ResourceTags } from '@ez4/aws-common';
import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { LinkedVariables } from '@ez4/project/library';
import type { BundleFiles } from '@ez4/bundler';

import {
  GetFunctionCommand,
  CreateFunctionCommand,
  DeleteFunctionCommand,
  UpdateFunctionCodeCommand,
  UpdateFunctionConfigurationCommand,
  PublishVersionCommand,
  CreateAliasCommand,
  UpdateAliasCommand,
  TagResourceCommand,
  UntagResourceCommand,
  waitUntilFunctionActive,
  waitUntilFunctionUpdated,
  waitUntilPublishedVersionActive,
  ResourceNotFoundException,
  SystemLogLevel,
  LogFormat,
  ListVersionsByFunctionCommand
} from '@aws-sdk/client-lambda';

import { waitCreation, waitDeletion, waitUpdates } from '@ez4/aws-common';
import { Tasks } from '@ez4/utils';

import { getSafeDescription } from '../utils/description';
import { getLambdaClient, getLambdaWaiter } from '../utils/deploy';
import { getFunctionArchitecture } from '../utils/architecture';
import { getFunctionRuntime } from '../utils/runtime';
import { FunctionDefaults } from '../utils/defaults';
import { assertVariables } from './helpers/variables';
import { getLogLevel } from './helpers/logging';
import { getZipBuffer } from './helpers/zip';
import { FunctionConstraints } from './constraints';
import { InvalidFunctionNameError } from './errors';
import { getDefaultVpcConfig } from './utils';

export type CreateRequest = {
  roleArn: Arn;
  files?: string[];
  functionName: string;
  handlerName: string;
  workspacePath?: string;
  sourceFiles: BundleFiles;
  description?: string;
  logGroup?: string;
  logLevel?: LogLevel;
  variables?: LinkedVariables;
  architecture: ArchitectureType;
  runtime: RuntimeType;
  timeout: number;
  memory: number;
  vpc?: boolean;
  tags?: ResourceTags;
};

export type CreateResponse = {
  functionVersion: string;
  functionArn: Arn;
};

export type ImportResponse = {
  functionArn: Arn;
};

export type UpdateConfigurationRequest = {
  roleArn?: Arn;
  handlerName?: string;
  description?: string;
  logGroup?: string;
  logLevel?: LogLevel;
  variables?: LinkedVariables;
  runtime?: RuntimeType;
  timeout?: number;
  memory?: number;
  vpc?: boolean;
};

export type UpdateSourceCodeRequest = {
  sourceFiles: BundleFiles;
  workspacePath?: string;
  architecture?: ArchitectureType;
  files?: string[];
};

export const importFunction = async (logger: OperationLogLine, functionName: string): Promise<ImportResponse | undefined> => {
  logger.update(`Importing function`);

  try {
    const response = await getLambdaClient().send(
      new GetFunctionCommand({
        FunctionName: functionName
      })
    );

    const functionArn = response.Configuration!.FunctionArn as Arn;

    return {
      functionArn
    };
  } catch (error) {
    if (!(error instanceof ResourceNotFoundException)) {
      throw error;
    }

    return undefined;
  }
};

export const createFunction = async (logger: OperationLogLine, request: CreateRequest): Promise<CreateResponse> => {
  logger.update(`Creating function`);

  const { functionName, variables } = request;

  if (variables) {
    assertVariables(variables);
  }

  if (functionName.length > FunctionConstraints.MaxNameLength) {
    throw new InvalidFunctionNameError(functionName, FunctionConstraints.MaxNameLength);
  }

  const vpcConfig = request.vpc ? await getDefaultVpcConfig() : undefined;

  const sourceFile = await getSourceZipFile(request.sourceFiles, request.files, request.workspacePath);
  const handlerName = getSourceHandlerName(request.handlerName);

  const { description, memory, timeout, architecture, runtime, roleArn, logGroup, logLevel } = request;

  const client = getLambdaClient();

  // If the given roleArn is new and still propagating on AWS, the creation will fail.
  // The `waitCreation` will keep retrying until max attempts.
  const response = await waitCreation(() => {
    return client.send(
      new CreateFunctionCommand({
        FunctionName: functionName,
        MemorySize: memory,
        Timeout: timeout,
        Role: roleArn,
        Publish: true,
        Handler: handlerName,
        Architectures: [getFunctionArchitecture(architecture)],
        Description: description && getSafeDescription(description),
        Runtime: getFunctionRuntime(runtime),
        PackageType: 'Zip',
        VpcConfig: {
          SecurityGroupIds: vpcConfig ? [vpcConfig.securityGroupId] : [],
          SubnetIds: vpcConfig ? vpcConfig.subnetIds : []
        },
        LoggingConfig: {
          LogGroup: logGroup,
          ApplicationLogLevel: getLogLevel(logLevel ?? FunctionDefaults.LogLevel),
          SystemLogLevel: SystemLogLevel.Warn,
          LogFormat: LogFormat.Json
        },
        Code: {
          ZipFile: sourceFile
        },
        Environment: {
          Variables: variables
        },
        Tags: {
          ...request.tags,
          ManagedBy: 'EZ4'
        }
      })
    );
  });

  const functionArn = response.FunctionArn as Arn;
  const functionVersion = response.Version!;

  const waiter = getLambdaWaiter(client);

  await waitUntilFunctionActive(waiter, {
    FunctionName: functionName
  });

  await waitUntilPublishedVersionActive(waiter, {
    FunctionName: functionName,
    Qualifier: functionVersion
  });

  return {
    functionVersion,
    functionArn
  };
};

export const updateAlias = async (logger: OperationLogLine, functionName: string, functionVersion: string) => {
  logger.update(`Updating alias`);

  const client = getLambdaClient();

  try {
    await client.send(
      new UpdateAliasCommand({
        Name: FunctionDefaults.AliasName,
        FunctionVersion: functionVersion,
        FunctionName: functionName
      })
    );
  } catch (error) {
    if (!(error instanceof ResourceNotFoundException)) {
      throw error;
    }

    await client.send(
      new CreateAliasCommand({
        Name: FunctionDefaults.AliasName,
        FunctionVersion: functionVersion,
        FunctionName: functionName
      })
    );
  }
};

export const updateSourceCode = async (logger: OperationLogLine, functionName: string, request: UpdateSourceCodeRequest) => {
  logger.update(`Updating source code`);

  const sourceFile = await getSourceZipFile(request.sourceFiles, request.files, request.workspacePath);

  const { architecture } = request;

  const client = getLambdaClient();

  const response = await client.send(
    new UpdateFunctionCodeCommand({
      Architectures: architecture && [getFunctionArchitecture(architecture)],
      FunctionName: functionName,
      ZipFile: sourceFile
    })
  );

  const functionArn = response.FunctionArn as Arn;

  await waitUntilFunctionUpdated(getLambdaWaiter(client), {
    FunctionName: functionName
  });

  return functionArn;
};

export const updateConfiguration = async (logger: OperationLogLine, functionName: string, request: UpdateConfigurationRequest) => {
  logger.update(`Updating configuration`);

  const { handlerName, variables } = request;

  if (variables) {
    assertVariables(variables);
  }

  const vpcConfig = request.vpc ? await getDefaultVpcConfig() : undefined;

  const { description, memory, timeout, runtime, roleArn, logGroup, logLevel } = request;

  const client = getLambdaClient();

  await client.send(
    new UpdateFunctionConfigurationCommand({
      Runtime: runtime && getFunctionRuntime(runtime),
      FunctionName: functionName,
      Description: description,
      MemorySize: memory,
      Timeout: timeout,
      Role: roleArn,
      ...(handlerName && {
        Handler: getSourceHandlerName(handlerName)
      }),
      VpcConfig: {
        SecurityGroupIds: vpcConfig ? [vpcConfig.securityGroupId] : [],
        SubnetIds: vpcConfig ? vpcConfig.subnetIds : []
      },
      LoggingConfig: {
        LogGroup: logGroup,
        ApplicationLogLevel: getLogLevel(logLevel ?? FunctionDefaults.LogLevel),
        SystemLogLevel: SystemLogLevel.Warn,
        LogFormat: LogFormat.Json
      },
      Environment: {
        Variables: variables
      }
    })
  );

  await waitUntilFunctionUpdated(getLambdaWaiter(client), {
    FunctionName: functionName
  });
};

export const deleteFunction = async (logger: OperationLogLine, functionName: string) => {
  logger.update(`Deleting function`);

  const client = getLambdaClient();

  // If the function is still in use due to a prior change that's not
  // done yet, keep retrying until max attempts.
  await waitDeletion(async () => {
    try {
      await client.send(
        new DeleteFunctionCommand({
          FunctionName: functionName
        })
      );
    } catch (error) {
      if (!(error instanceof ResourceNotFoundException)) {
        throw error;
      }
    }
  });
};

export const publishFunction = async (logger: OperationLogLine, functionName: string) => {
  logger.update(`Publishing version`);

  const client = getLambdaClient();

  const response = await client.send(
    new PublishVersionCommand({
      FunctionName: functionName
    })
  );

  const functionVersion = response.Version!;

  await waitUntilPublishedVersionActive(getLambdaWaiter(client), {
    FunctionName: functionName,
    Qualifier: functionVersion
  });

  return functionVersion;
};

export const unpublishFunctions = async (logger: OperationLogLine, functionName: string, activeVersion: string) => {
  logger.update(`Unpublishing versions`);

  const client = getLambdaClient();

  const response = await client.send(
    new ListVersionsByFunctionCommand({
      FunctionName: functionName,
      MaxItems: 25
    })
  );

  const unpublishTasks = response.Versions?.map(({ Version }) => async () => {
    if (Version && Version !== '$LATEST' && Version !== activeVersion) {
      await client.send(
        new DeleteFunctionCommand({
          FunctionName: functionName,
          Qualifier: Version
        })
      );
    }
  });

  if (unpublishTasks) {
    await Tasks.safeRun(unpublishTasks);
  }
};

export const tagFunction = async (logger: OperationLogLine, functionArn: Arn, tags: ResourceTags) => {
  logger.update(`Tag function`);

  const client = getLambdaClient();

  // Concurrent updates on the function may make this request fail.
  // The `waitUpdates` will keep retrying until max attempts.
  await waitUpdates(() => {
    return client.send(
      new TagResourceCommand({
        Resource: functionArn,
        Tags: {
          ...tags,
          ManagedBy: 'EZ4'
        }
      })
    );
  });
};

export const untagFunction = async (logger: OperationLogLine, functionArn: Arn, tagKeys: string[]) => {
  logger.update(`Untag function`);

  const client = getLambdaClient();

  // Concurrent updates on the function may make this request fail.
  // The `waitUpdates` will keep retrying until max attempts.
  await waitUpdates(() => {
    return client.send(
      new UntagResourceCommand({
        Resource: functionArn,
        TagKeys: tagKeys
      })
    );
  });
};

const getSourceZipFile = (sourceFiles: BundleFiles, additionalFiles?: string[], workspacePath?: string) => {
  return getZipBuffer(sourceFiles, additionalFiles, workspacePath);
};

const getSourceHandlerName = (handlerName: string) => {
  return `main.${handlerName}`;
};
