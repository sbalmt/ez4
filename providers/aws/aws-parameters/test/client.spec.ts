import type { EntryStates } from '@ez4/state';

import { randomUUID } from 'node:crypto';
import { equal, notEqual, ok, rejects } from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { describe, it } from 'node:test';

import { createParameter, isParameterState, registerTriggers } from '@ez4/aws-parameters';
import { Client } from '@ez4/aws-parameters/client';
import { deepClone } from '@ez4/utils';
import { deploy } from '@ez4/aws-common';
import { SecretType } from '@ez4/vault';

describe('parameters client', { timeout: 90000 }, () => {
  const name = `ez4-test-parameters-client-${randomUUID()}/api-key`;

  let lastState: EntryStates | undefined;
  let parameterId: string | undefined;
  let vaultClient: ReturnType<typeof Client.make>;

  registerTriggers();

  it('assert :: deploy', async () => {
    const localState: EntryStates = {};

    const resource = createParameter(localState, {
      name,
      type: SecretType.Secure,
      getParameterValue: () => 'initial-secret'
    });

    parameterId = resource.entryId;

    const { result } = await deploy(localState, undefined);

    const resultResource = result[parameterId];

    ok(resultResource && isParameterState(resultResource));
    ok(resultResource.result);

    const { name: parameterName } = resultResource.result;

    vaultClient = Client.make({
      apiKey: {
        name: parameterName,
        ttl: 300
      },
      withoutDefault: {
        name: parameterName
      },
      disabled: {
        name: parameterName,
        ttl: 0
      },
      fixedTTL: {
        name: parameterName,
        ttl: 1
      },
      concurrent: {
        name: parameterName,
        ttl: 300
      },
      missing: {
        name: `${parameterName}-missing`,
        ttl: 300
      }
    });

    lastState = result;
  });

  it('assert :: read secrets', async () => {
    ok(vaultClient);

    const apiKey = await vaultClient.read('apiKey');
    const withoutDefault = await vaultClient.read('withoutDefault', { ttl: 300 });
    const disabled = await vaultClient.read('disabled', { ttl: 300 });
    const fixedTTL = await vaultClient.read('fixedTTL');

    equal(apiKey, 'initial-secret');
    equal(withoutDefault, 'initial-secret');
    equal(disabled, 'initial-secret');
    equal(fixedTTL, 'initial-secret');
  });

  it('assert :: share and bypass in-flight reads', async () => {
    ok(vaultClient);

    const cachedRead = vaultClient.read('concurrent');
    const sharedRead = vaultClient.read('concurrent');
    const bypassRead = vaultClient.read('concurrent', { ttl: 0 });
    const sharedAfterBypass = vaultClient.read('concurrent');

    const [cached, shared, bypassed, sharedAfter] = await Promise.all([cachedRead, sharedRead, bypassRead, sharedAfterBypass]);

    equal(cachedRead, sharedRead);
    notEqual(cachedRead, bypassRead);
    equal(cachedRead, sharedAfterBypass);

    equal(cached, 'initial-secret');
    equal(bypassed, 'initial-secret');
    equal(shared, 'initial-secret');
    equal(sharedAfter, 'initial-secret');
  });

  it('assert :: retry failed reads', async () => {
    ok(vaultClient);

    const first = vaultClient.read('missing');
    const shared = vaultClient.read('missing');

    equal(first, shared);
    await rejects(first);

    const retry = vaultClient.read('missing');

    notEqual(first, retry);
    await rejects(retry);
  });

  it('assert :: update value', async () => {
    ok(parameterId && lastState);

    const localState = deepClone(lastState);
    const resource = localState[parameterId];

    ok(resource && isParameterState(resource));

    resource.parameters.getParameterValue = () => 'updated-secret';

    const { result } = await deploy(localState, lastState);

    lastState = result;
  });

  it('assert :: read cached secrets', async () => {
    ok(vaultClient);

    const cached = await vaultClient.read('apiKey');
    const withoutDefault = await vaultClient.read('withoutDefault');
    const disabled = await vaultClient.read('disabled');
    const overridden = await vaultClient.read('apiKey', { ttl: 0 });
    const cachedAfterOverride = await vaultClient.read('apiKey');
    const cachedWithoutDefault = await vaultClient.read('withoutDefault', { ttl: 300 });
    const concurrent = await vaultClient.read('concurrent');

    equal(cached, 'initial-secret');
    equal(withoutDefault, 'updated-secret');
    equal(disabled, 'updated-secret');
    equal(overridden, 'updated-secret');
    equal(cachedAfterOverride, 'initial-secret');
    equal(cachedWithoutDefault, 'initial-secret');
    equal(concurrent, 'initial-secret');
  });

  it('assert :: expire a fixed ttl', async () => {
    ok(vaultClient);

    const cached = await vaultClient.read('fixedTTL', { ttl: 300 });

    await setTimeout(1100);

    const refreshed = await vaultClient.read('fixedTTL');
    const cachedAfterRefresh = await vaultClient.read('fixedTTL', { ttl: 300 });

    equal(cached, 'initial-secret');
    equal(refreshed, 'updated-secret');
    equal(cachedAfterRefresh, 'updated-secret');
  });

  it('assert :: destroy', async () => {
    ok(parameterId && lastState);

    const { result } = await deploy(undefined, lastState, {
      force: true
    });

    equal(result[parameterId], undefined);
  });
});
