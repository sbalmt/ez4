import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { ok, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { assertNoUnresolvedDefinitions } from '../src/utils/assertion';
import { UnresolvedDefinitionsError } from '../src/errors/bundler';
import { getEntrypointCode } from '../src/utils/entrypoint';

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

  it('assert :: initializes the repository before the service context', async () => {
    const directory = await mkdtemp(join(tmpdir(), 'ez4-entrypoint-'));
    const templateFile = join(directory, 'template.ts');

    await writeFile(templateFile, 'export const handler = () => handle();');

    const contents = await getEntrypointCode({
      filePrefix: 'test',
      templateFile,
      bundleFile: templateFile,
      exportName: 'handler',
      resourceName: 'test',
      projectPrefix: 'ez4',
      projectBranch: '',
      projectName: 'test',
      handlers: [
        {
          functionName: 'handler',
          sourceFile: 'handler.ts'
        }
      ],
      context: {
        service: {
          module: 'makeService',
          from: 'example',
          constructor: 'new makeService()'
        }
      }
    });

    ok(contents.indexOf('const __EZ4_REPOSITORY') < contents.indexOf('const __EZ4_CONTEXT'));
    ok(contents.indexOf('const __EZ4_CONTEXT') < contents.indexOf('const __EZ4_HANDLERS'));

    await rm(directory, { recursive: true });
  });
});
