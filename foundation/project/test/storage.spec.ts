import { equal } from 'node:assert/strict';
import { describe, it } from 'node:test';
import { join, resolve } from 'node:path';

import { getTemporaryPath } from '../src/storage/utils';

describe('temporary storage', () => {
  const workspacePath = '/home/user/project';

  it('assert :: keeps absolute files inside the workspace temporary folder', () => {
    const filePath = '/home/user/project/src/index.ts';

    const temporaryPath = getTemporaryPath(workspacePath, filePath);
    const expectedPath = resolve(workspacePath, '.ez4/src/index.ts');

    equal(temporaryPath, expectedPath);
  });

  it('assert :: normalizes files outside the workspace into the temporary folder', () => {
    const filePath = '/home/user/shared/package/handler.ts';

    const temporaryPath = getTemporaryPath(workspacePath, filePath);
    const expectedPath = join(workspacePath, '.ez4/shared/package/handler.ts');

    equal(temporaryPath, expectedPath);
  });
});
