import type { Metafile } from 'esbuild';

import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';

import { MissingEntrypointError, UnresolvedDefinitionsError } from '../errors/bundler';

const DEFINITION_PATTERN = /\b(__EZ4_[A-F0-9]{32}_[A-Z0-9_]+)\b/;

type MetafileOutputs = Metafile['outputs'];

export const assertEntrypointExport = (sourceFile: string, outputFile: string, outputs: MetafileOutputs, exportName: string) => {
  const entrypoint = Object.entries(outputs).find(([file]) => resolve(file) === outputFile);

  if (!entrypoint?.[1].exports.includes(exportName)) {
    throw new MissingEntrypointError(sourceFile, exportName);
  }
};

export const assertNoUnresolvedDefinitions = async (sourceFile: string, bundleFiles: string[]) => {
  const hasDefinitions = await Promise.all(
    bundleFiles.map(async (file) => {
      const contents = await readFile(file, 'utf8');

      return DEFINITION_PATTERN.test(contents);
    })
  );

  if (hasDefinitions.some((value) => value)) {
    throw new UnresolvedDefinitionsError(sourceFile);
  }
};
