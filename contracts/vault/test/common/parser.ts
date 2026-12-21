import { equal } from 'node:assert/strict';

import { buildReflection } from '@ez4/project/library';
import { getVaultServicesMetadata } from '@ez4/vault/library';

export const parseFile = (fileName: string, errorCount: number) => {
  const sourceFile = `./test/input/${fileName}.ts`;

  const { reflection } = buildReflection([sourceFile]);
  const { errors } = getVaultServicesMetadata(reflection);

  equal(errors.length, errorCount);

  return errors;
};
