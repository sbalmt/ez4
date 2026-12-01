import { dirname, normalize, relative } from 'node:path';

import AdminZip from 'adm-zip';

export const getZipBuffer = async ([mainFile, ...chunkFiles]: string[], additionalFiles?: string[]) => {
  if (!mainFile) {
    throw new Error('Function bundle entrypoint file is missing.');
  }

  const zip = new AdminZip();

  additionalFiles?.forEach((localFile) => {
    zip.addLocalFile(localFile, dirname(normalize(localFile)));
  });

  chunkFiles.forEach((chunkFile) => {
    zip.addLocalFile(chunkFile, relative(dirname(mainFile), dirname(chunkFile)));
  });

  zip.addLocalFile(mainFile);

  return zip.toBufferPromise();
};
