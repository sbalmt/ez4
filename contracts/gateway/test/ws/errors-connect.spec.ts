import { ok, equal, deepEqual } from 'assert/strict';
import { describe, it } from 'node:test';

import { InvalidServicePropertyError } from '@ez4/common/library';

import {
  registerTriggers,
  IncompleteTargetError,
  IncompleteServiceError,
  IncorrectConnectionTypeError,
  InvalidConnectionTypeError
} from '@ez4/gateway/library';

import { parseFile } from './common/parser';

describe('ws connect metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete service connect', () => {
    const [error1, error2] = parseFile('incomplete-connect', 2);

    ok(error1 instanceof IncompleteTargetError);
    deepEqual(error1.properties, ['handler']);

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['connect']);
  });

  it('assert :: invalid connect property', () => {
    const [error1] = parseFile('invalid-connect-property', 1);

    ok(error1 instanceof InvalidServicePropertyError);
    deepEqual(error1.propertyName, 'invalid_property');
  });

  it('assert :: invalid connect type', () => {
    const [error1, error2] = parseFile('invalid-connect-type', 2);

    ok(error1 instanceof InvalidConnectionTypeError);

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['connect']);
  });

  it('assert :: incorrect connect type', () => {
    const [error1, error2] = parseFile('incorrect-connect-type', 2);

    ok(error1 instanceof IncorrectConnectionTypeError);
    equal(error1.connectionType, 'TestConnection');

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['connect']);
  });
});
