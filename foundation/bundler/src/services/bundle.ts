import type { BundleFiles, BundlerOptions } from '../types/bundler';

import { availableParallelism } from 'node:os';
import { join, parse, resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';

import { build, formatMessages } from 'esbuild';

import { getTemporaryPath } from '@ez4/project/library';
import { hashObject, Tasks, toKebabCase } from '@ez4/utils';
import { Logger } from '@ez4/logger';

import { getCompatibilityCode, getEntrypointCode, getEntrypointPlugin } from '../utils/entrypoint';
import { MissingEntrypointError, SourceFileError } from '../errors/bundler';

const FILES_CACHE = new Map<string, BundleFiles>();

const AVAILABLE_CPUS = Math.max(1, Math.floor(availableParallelism() / 2));

const BUNDLE_QUEUE = new Tasks.Queue({
  concurrency: AVAILABLE_CPUS
});

export const clearBundleCache = () => {
  FILES_CACHE.clear();
};

export const getFunctionBundle = (provider: string, options: BundlerOptions) => {
  return BUNDLE_QUEUE.run(() => getBundleFile(provider, options));
};

const getBundleFile = async (provider: string, options: BundlerOptions) => {
  const workspacePath = resolve(options.workspacePath ?? process.cwd());

  const cacheEntry = hashObject({ ...options, workspacePath });
  const cacheFiles = FILES_CACHE.get(cacheEntry);

  if (cacheFiles?.every((file) => existsSync(file))) {
    return cacheFiles;
  }

  const { handler, filePrefix, target, debug } = options;
  const { sourceFile, functionName } = handler;

  const { dir: targetPath, name: targetName } = parse(sourceFile);

  const handlerName = toKebabCase(functionName);
  const storagePath = join(targetPath, `${filePrefix}.${targetName}.${handlerName}`, cacheEntry);
  const wrapperFile = options.entrypointFile && resolve(workspacePath, options.entrypointFile);

  const outputPath = getTemporaryPath(workspacePath, storagePath);
  const outputFile = join(outputPath, 'main.mjs');

  await mkdir(outputPath, {
    recursive: true
  });

  const result = await build({
    treeShaking: !debug,
    minifyWhitespace: true,
    minifySyntax: true,
    keepNames: true,
    metafile: true,
    bundle: true,
    platform: 'node',
    packages: 'bundle',
    external: ['@aws-sdk/*'],
    format: 'esm',
    target,
    banner: {
      js: getCompatibilityCode()
    },
    ...(wrapperFile
      ? {
          splitting: true,
          plugins: [await getEntrypointPlugin(options, workspacePath)],
          chunkNames: 'chunks/[name]-[hash]',
          outdir: outputPath,
          entryPoints: {
            main: wrapperFile
          },
          outExtension: {
            '.js': '.mjs'
          }
        }
      : {
          outfile: outputFile,
          stdin: {
            resolveDir: workspacePath,
            contents: await getEntrypointCode(options),
            sourcefile: 'stdin.ts',
            loader: 'ts'
          }
        }),
    define: {
      ...options.define,
      EZ4_RESOURCE_NAME: `'${options.resourceName}'`,
      EZ4_PROJECT_BRANCH: JSON.stringify(options.projectBranch),
      EZ4_PROJECT_PREFIX: JSON.stringify(options.projectPrefix),
      EZ4_PROJECT_NAME: JSON.stringify(options.projectName),
      EZ4_IS_DEBUG_RUNTIME: `${!!debug}`,
      EZ4_IS_REMOTE_RUNTIME: 'true'
    }
  });

  const [errors, warnings] = await Promise.all([
    formatMessages(result.errors, {
      kind: 'error',
      color: false
    }),
    formatMessages(result.warnings, {
      kind: 'warning',
      color: false
    })
  ]);

  warnings.forEach((message) => Logger.warn(`[${provider}]: ${message}`));
  errors.forEach((message) => Logger.error(`[${provider}]: ${message}`));

  if (errors.length) {
    throw new SourceFileError(sourceFile);
  }

  const outputs = result.metafile?.outputs ?? {};
  const entrypoint = Object.entries(outputs).find(([file]) => resolve(file) === outputFile);

  if (!entrypoint?.[1].exports.includes(options.exportName)) {
    const entrypointFile = options.entrypointFile ?? options.templateFile;

    throw new MissingEntrypointError(entrypointFile, options.exportName);
  }

  const bundleFiles: BundleFiles = [
    outputFile,
    ...Object.keys(outputs)
      .map((file) => resolve(file))
      .filter((file) => file !== outputFile)
  ];

  FILES_CACHE.set(cacheEntry, bundleFiles);

  return bundleFiles;
};
