import { deepEqual, ok } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { registerTriggers, IncompleteServiceError } from '@ez4/vault/library';
import { InvalidServicePropertyError } from '@ez4/common/library';

import { parseFile } from './common/parser';

describe('vault service metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete vault service', () => {
    const [error] = parseFile('incomplete-service', 1);

    ok(error instanceof IncompleteServiceError);
    deepEqual(error.properties, ['secrets']);
  });

  it('assert :: invalid service property', () => {
    const [error] = parseFile('invalid-service-property', 1);

    ok(error instanceof InvalidServicePropertyError);

    deepEqual(error.serviceName, 'TestVault');
    deepEqual(error.propertyName, 'invalid_property');
  });
});
