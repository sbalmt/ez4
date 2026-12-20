import { readFileSync } from 'node:fs';
import { deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { registerTriggers as registerFactoryTriggers } from '@ez4/factory/library';
import { registerTriggers } from '@ez4/vault/library';
import { buildMetadata } from '@ez4/project/library';

const testFile = (fileName: string) => {
  const sourceFile = `./test/input/output-${fileName}.ts`;
  const outputFile = `./test/output/${fileName}.json`;
  const { metadata } = buildMetadata([sourceFile]);

  deepEqual(metadata, JSON.parse(readFileSync(outputFile).toString()));
};

describe('vault metadata', () => {
  registerFactoryTriggers();
  registerTriggers();

  process.env.EZ4_VAULT_TEST_TOKEN = 'test-secret';

  it('assert :: basic service', () => testFile('service'));
  it('assert :: service secrets', () => testFile('secrets'));
  it('assert :: vault dependents', () => testFile('dependents'));
});
