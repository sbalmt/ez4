import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { rejects } from 'node:assert/strict';

import { assertNoUnresolvedDefinitions } from '../src/utils/assertion';
import { UnresolvedDefinitionsError } from '../src/errors/bundler';

describe('bundle definitions', () => {
  it('assert :: finds unresolved definition tokens', async () => {
    const definition = '__EZ4_A17C9E24B6F038D5C842E10A7B93D6F4_SECRET_ARN';
    const contents = `const secretArn = ${definition}; console.log(${definition});`;
    const directory = await mkdtemp(join(tmpdir(), 'ez4-definitions-'));
    const sourceFile = join(directory, 'main.mjs');

    await writeFile(sourceFile, contents);

    await rejects(assertNoUnresolvedDefinitions('source.ts', [sourceFile]), UnresolvedDefinitionsError);
    await rm(directory, { recursive: true });
  });

  it('assert :: ignores resolved values and internal identifiers', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'ez4-definitions-'));
    const sourceFile = join(directory, 'main.mjs');

    await writeFile(sourceFile, `const __EZ4_CONTEXT = {}; console.log('secret-arn');`);

    await assertNoUnresolvedDefinitions('source.ts', [sourceFile]);
    await rm(directory, { recursive: true });
  });
});
