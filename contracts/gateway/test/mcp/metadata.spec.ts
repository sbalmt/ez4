import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { deepEqual } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { registerTriggers } from '@ez4/gateway/library';
import { buildMetadata } from '@ez4/project/library';

const testFile = (fileName: string, overwrite = false) => {
  const sourceFile = `./test/mcp/input/output-${fileName}.ts`;
  const outputFile = `./test/mcp/output/${fileName}.json`;

  const { metadata } = buildMetadata([sourceFile]);

  if (!existsSync(outputFile) || overwrite) {
    writeFileSync(outputFile, JSON.stringify(metadata, undefined, 2));
  } else {
    deepEqual(metadata, JSON.parse(readFileSync(outputFile).toString()));
  }
};

describe('mcp metadata', () => {
  registerTriggers();

  it('assert :: service route', () => testFile('route'));
  it('assert :: route tools', () => testFile('tools'));
  it('assert :: tool request', () => testFile('request'));
  it('assert :: tool response', () => testFile('response'));
});
