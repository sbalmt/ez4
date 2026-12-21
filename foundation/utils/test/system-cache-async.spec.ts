import { equal, notEqual, rejects } from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { describe, it } from 'node:test';

import { Cache } from '@ez4/utils';

describe('system cache utils', () => {
  it('assert :: cache and expire values', async () => {
    const cache = new Cache.Async<string, number>();

    let value = 0;

    const cached = await cache.get('key', 0.01, () => ++value);
    const shared = await cache.get('key', 0.01, () => ++value);

    equal(cached, 1);
    equal(shared, 1);

    await setTimeout(20);

    const expired = await cache.get('key', 0.01, () => ++value);

    equal(expired, 2);
  });

  it('assert :: share in-flight loads', async () => {
    const cache = new Cache.Async<string, string>();

    let loads = 0;

    const loader = async () => {
      loads++;
      await setTimeout(10);
      return 'value';
    };

    const first = cache.get('key', 30, loader);
    const second = cache.get('key', 30, loader);

    equal(first, second);
    equal(await first, 'value');
    equal(await second, 'value');
    equal(loads, 1);
  });

  it('assert :: bypass cache and in-flight loads', async () => {
    const cache = new Cache.Async<string, number>();

    let value = 0;

    const first = cache.get('key', 30, () => ++value);
    const bypassed = cache.get('key', 0, () => ++value);

    notEqual(first, bypassed);

    equal(await first, 1);
    equal(await bypassed, 2);
    equal(await cache.get('key', 30, () => ++value), 1);
  });

  it('assert :: retry failed loads', async () => {
    const cache = new Cache.Async<string, string>();

    const first = cache.get('key', 30, () => {
      throw new Error('failed');
    });

    const shared = cache.get('key', 30, () => 'unexpected');

    equal(first, shared);

    await rejects(first);

    const retried = cache.get('key', 30, () => 'value');

    notEqual(first, retried);

    equal(await retried, 'value');
  });

  it('assert :: invalidate values and pending loads', async () => {
    const cache = new Cache.Async<string, string>();

    let release!: () => void;

    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });

    const first = cache.get('key', 30, async () => {
      await pending;
      return 'old';
    });

    cache.delete('key');

    const second = cache.get('key', 30, () => 'new');

    release();

    equal(await first, 'old');
    equal(await second, 'new');

    const cached = await cache.get('key', 30, () => 'unexpected');

    equal(cached, 'new');

    cache.clear();

    const cleared = await cache.get('key', 30, () => 'cleared');

    equal(cleared, 'cleared');
  });
});
