import type { LinkedContext } from '@ez4/project/library';

export type BundleFiles = [string, ...string[]];

export type BundlerEntrypoint = {
  functionName: string;
  sourceFile: string;
  module?: string;
};

export type BundlerOptions = {
  filePrefix: string;
  templateFile: string;
  workspacePath?: string;
  entrypointFile?: string;
  exportName: string;
  bundleFile: string;
  resourceName: string;
  projectName: string;
  projectVersion?: string;
  projectPrefix: string;
  projectBranch: string;
  listener?: BundlerEntrypoint;
  middlewares?: BundlerEntrypoint[];
  handlers: [BundlerEntrypoint, ...BundlerEntrypoint[]];
  context?: Record<string, LinkedContext>;
  define?: Record<string, string>;
  external?: string[];
  target?: string;
  debug?: boolean;
};
