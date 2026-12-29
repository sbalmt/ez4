import type { EntryState, StepContext } from '@ez4/state';
import type { LinkedVariables } from '@ez4/project/library';
import type { BundleFiles } from '@ez4/bundler';
import type { Arn } from '@ez4/aws-common';
import type { CreateRequest, CreateResponse } from './client';

export const FunctionServiceName = 'AWS:Lambda/Function';

export const FunctionServiceType = 'aws:lambda.function';

export type GetFunctionFiles = () => string[];
export type GetFunctionVariables = () => Promise<LinkedVariables> | LinkedVariables;
export type GetFunctionBundle = (context: StepContext) => Promise<BundleFiles> | BundleFiles;
export type GetFunctionHash = () => Promise<string | undefined> | string | undefined;

export type FunctionRelease = {
  tagName?: string;
  variableName?: string;
  version: string;
};

export type FunctionParameters = Omit<CreateRequest, 'logGroup' | 'roleArn' | 'publish' | 'variables' | 'sourceFiles'> & {
  getFunctionFiles: GetFunctionFiles;
  getFunctionVariables: GetFunctionVariables;
  getFunctionBundle: GetFunctionBundle;
  getFunctionHash: GetFunctionHash;
  sourceFiles: string[];
  workspacePath?: string;
  entrypointFile?: string;
  projectPrefix: string;
  projectBranch: string;
  projectName: string;
  dependencies?: string[];
  release?: FunctionRelease;
};

export type FunctionResult = CreateResponse & {
  variables: LinkedVariables;
  valuesHash?: string;
  sourceHash: string;
  bundleHash: string;
  filesHash?: string;
  logGroup?: string;
  roleArn: Arn;
};

export type FunctionState = EntryState & {
  type: typeof FunctionServiceType;
  parameters: FunctionParameters;
  result?: FunctionResult;
};
