import { ok, equal, deepEqual } from 'assert/strict';
import { describe, it } from 'node:test';

import { InvalidServicePropertyError } from '@ez4/common/library';

import {
  registerTriggers,
  IncompleteTargetError,
  IncompleteServiceError,
  IncorrectMessageTypeError,
  InvalidMessageTypeError
} from '@ez4/gateway/library';

import { parseFile } from './common/parser';

describe('ws message metadata errors', () => {
  registerTriggers();

  it('assert :: incomplete service message', () => {
    const [error1, error2] = parseFile('incomplete-message', 2);

    ok(error1 instanceof IncompleteTargetError);
    deepEqual(error1.properties, ['handler']);

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['message']);
  });

  it('assert :: invalid message property', () => {
    const [error1] = parseFile('invalid-message-property', 1);

    ok(error1 instanceof InvalidServicePropertyError);
    deepEqual(error1.propertyName, 'invalid_property');
  });

  it('assert :: invalid message type', () => {
    const [error1, error2] = parseFile('invalid-message-type', 2);

    ok(error1 instanceof InvalidMessageTypeError);

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['message']);
  });

  it('assert :: incorrect message type', () => {
    const [error1, error2] = parseFile('incorrect-message-type', 2);

    ok(error1 instanceof IncorrectMessageTypeError);
    equal(error1.messageType, 'TestMessage');

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['message']);
  });
});
