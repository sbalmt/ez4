import { dirname, normalize, relative, resolve } from 'node:path';

import AdminZip from 'adm-zip';

export const getZipBuffer = async (sourceFiles: string[], additionalFiles?: string[], workspacePath?: string) => {
  if (!sourceFiles.length) {
    throw new Error('Function bundle entrypoint file is missing.');
  }

  const currentDirectory = resolve(workspacePath ?? process.cwd());
  const entrypointFile = resolve(currentDirectory, sourceFiles[0]);

  const zip = new AdminZip();

  additionalFiles?.forEach((localFile) => {
    const absoluteFile = resolve(currentDirectory, localFile);

    zip.addLocalFile(absoluteFile, dirname(normalize(localFile)));
  });

  sourceFiles.forEach((sourceFile) => {
    const absoluteFile = resolve(currentDirectory, sourceFile);

    zip.addLocalFile(absoluteFile, relative(dirname(entrypointFile), dirname(absoluteFile)));
  });

  return zip.toBufferPromise();
};
