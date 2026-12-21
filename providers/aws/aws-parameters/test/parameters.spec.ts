import type { EntryState, EntryStates } from '@ez4/state';

import { randomUUID } from 'node:crypto';
import { deepEqual, equal, ok } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { createParameter, isParameterState, registerTriggers } from '@ez4/aws-parameters';
import { deepClone, hashData } from '@ez4/utils';
import { deploy } from '@ez4/aws-common';
import { SecretType } from '@ez4/vault';

const assertDeploy = async <E extends EntryState>(resourceId: string, newState: EntryStates<E>, oldState: EntryStates<E> | undefined) => {
  const { result: state, errors } = await deploy(newState, oldState);

  deepEqual(errors, []);

  const resource = state[resourceId];

  ok(resource?.result);
  ok(isParameterState(resource));

  const { valueHash } = resource.result;

  ok(valueHash);

  return {
    result: resource.result,
    state
  };
};

describe('parameters', { timeout: 90000 }, () => {
  const name = `ez4-test-parameters-${randomUUID()}/api-key`;

  let lastState: EntryStates | undefined;
  let parameterId: string | undefined;

  registerTriggers();

  it('assert :: deploy', async () => {
    const localState: EntryStates = {};

    const resource = createParameter(localState, {
      name,
      type: SecretType.Secure,
      getParameterValue: () => 'initial-secret',
      tags: { test1: 'ez4-tag1', test2: 'ez4-tag2' }
    });

    parameterId = resource.entryId;

    const { result, state } = await assertDeploy(parameterId, localState, undefined);

    lastState = state;

    equal(result.name, name);

    equal(result.valueHash, hashData('initial-secret'));
  });

  it('assert :: update value', async () => {
    ok(parameterId && lastState);

    const localState = deepClone(lastState);
    const resource = localState[parameterId];

    ok(resource && isParameterState(resource));

    resource.parameters.getParameterValue = () => 'updated-secret';

    const { result, state } = await assertDeploy(parameterId, localState, lastState);

    lastState = state;

    equal(result.valueHash, hashData('updated-secret'));
  });

  it('assert :: update tags', async () => {
    ok(parameterId && lastState);

    const localState = deepClone(lastState);
    const resource = localState[parameterId];

    ok(resource && isParameterState(resource));

    resource.parameters.tags = {
      test2: 'ez4-tag2',
      test3: 'ez4-tag3'
    };

    const { state } = await assertDeploy(parameterId, localState, lastState);

    lastState = state;
  });

  it('assert :: destroy', async () => {
    ok(parameterId && lastState);

    const { result } = await deploy(undefined, lastState, {
      force: true
    });

    equal(result[parameterId], undefined);
  });
});
