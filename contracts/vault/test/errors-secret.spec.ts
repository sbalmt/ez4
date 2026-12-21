import { deepEqual, ok } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { InvalidServicePropertyError } from '@ez4/common/library';

import {
  IncompleteSecretError,
  IncompleteServiceError,
  IncorrectSecretTypeError,
  InvalidSecretTypeError,
  InvalidSecretsTypeError,
  registerTriggers
} from '@ez4/vault/library';

import { parseFile } from './common/parser';

describe('vault secret metadata errors', () => {
  registerTriggers();

  process.env.EZ4_VAULT_TEST_EMPTY = '';

  it('assert :: invalid secrets (declaration)', () => {
    const [error1, error2] = parseFile('invalid-secrets-class', 2);

    ok(error1 instanceof InvalidSecretsTypeError);

    ok(error2 instanceof IncompleteServiceError);
    deepEqual(error2.properties, ['secrets']);
  });

  it('assert :: incomplete secret (type)', () => {
    const [error] = parseFile('incomplete-secret-type', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['type']);
  });

  it('assert :: incomplete secret (value)', () => {
    const [error] = parseFile('incomplete-secret-value', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['value']);
  });

  it('assert :: incomplete secret (type and value)', () => {
    const [error] = parseFile('incomplete-secret', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['type', 'value']);
  });

  it('assert :: invalid secret (declaration)', () => {
    const [error] = parseFile('invalid-secret-class', 1);

    ok(error instanceof InvalidSecretTypeError);
  });

  it('assert :: incorrect secret type', () => {
    const [error] = parseFile('incorrect-secret-type', 1);

    ok(error instanceof IncorrectSecretTypeError);
    deepEqual(error.secretType, 'UnmarkedSecret');
  });

  it('assert :: invalid secret (property)', () => {
    const [error] = parseFile('invalid-secret-property', 1);

    ok(error instanceof InvalidServicePropertyError);

    deepEqual(error.serviceName, 'TestVault');
    deepEqual(error.propertyName, 'unexpected');
  });

  it('assert :: invalid secret (type)', () => {
    const [error] = parseFile('invalid-secret-type', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['type']);
  });

  it('assert :: invalid secret (value)', () => {
    const [error] = parseFile('invalid-secret-value', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['value']);
  });

  it('assert :: invalid secret (empty value)', () => {
    const [error] = parseFile('invalid-secret-empty', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['value']);
  });

  it('assert :: invalid secret (environment value)', () => {
    const [error] = parseFile('invalid-secret-environment', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['value']);
  });

  it('assert :: invalid secret (environment empty value)', () => {
    const [error] = parseFile('invalid-secret-empty-environment', 1);

    ok(error instanceof IncompleteSecretError);
    deepEqual(error.properties, ['value']);
  });
});
