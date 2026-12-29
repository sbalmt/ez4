import { writeFile, readFile, mkdir } from 'node:fs/promises';
import { dirname, normalize, resolve, relative, sep, isAbsolute, parse } from 'node:path';
import { existsSync } from 'node:fs';

const TEMPORARY_FOLDER = '.ez4';

export const getTemporaryPath = (workspacePath: string, filePath: string) => {
  const relativePath = isAbsolute(filePath) ? relative(workspacePath, filePath) : filePath;

  const { dir, base } = parse(relativePath);

  const path = normalize(dir).replaceAll(`..${sep}`, '');

  return resolve(workspacePath, TEMPORARY_FOLDER, path, base);
};

export const saveTemporaryFile = async (workspacePath: string, filePath: string, content: string | Buffer) => {
  const path = getTemporaryPath(workspacePath, filePath);

  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
};

export const readTemporaryFile = async (workspacePath: string, filePath: string) => {
  const path = getTemporaryPath(workspacePath, filePath);

  if (!existsSync(path)) {
    return undefined;
  }

  const buffer = await readFile(path);

  return buffer.toString();
};
