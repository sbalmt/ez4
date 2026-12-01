import type { BundleFiles } from '@ez4/bundler';

import { dirname, resolve } from 'node:path';

import { getBundleHash } from '@ez4/bundler';

export const getBundlePackHash = (functionName: string, sourceFiles: BundleFiles, workspacePath?: string) => {
  const currentDirectory = resolve(workspacePath ?? process.cwd());
  const storageDirectory = dirname(resolve(currentDirectory, sourceFiles[0]));

  const bundleFiles = sourceFiles.map((file) => resolve(currentDirectory, file));

  return getBundleHash(`pack:${currentDirectory}:${functionName}`, bundleFiles, storageDirectory);
};

export const getSourceCodeHash = (functionName: string, sourceFiles: string[], workspacePath?: string) => {
  const currentDirectory = resolve(workspacePath ?? process.cwd());

  return getBundleHash(`code:${currentDirectory}:${functionName}`, sourceFiles, currentDirectory);
};

export const getExtraFilesHash = (functionName: string, extraFiles: string[], workspacePath?: string) => {
  const currentDirectory = resolve(workspacePath ?? process.cwd());

  return getBundleHash(`file:${currentDirectory}:${functionName}`, extraFiles, currentDirectory);
};
