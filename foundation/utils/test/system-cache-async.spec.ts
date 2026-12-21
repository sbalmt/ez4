import { equal, notEqual, rejects } from 'node:assert/strict';
import { setTimeout } from 'node:timers/promises';
import { describe, it } from 'node:test';

import { Cache } from '@ez4/utils';

describe('system cache utils', () => {
  it('assert :: cache and expire values', async () => {
    let value = 0;

    const cache = new Cache.Async<string, number>({
      onResolve: () => ++value
    });

    const cached = await cache.get('key', 0.01);
    const shared = await cache.get('key', 0.01);

    equal(cached, 1);
    equal(shared, 1);

    await setTimeout(20);

    const expired = await cache.get('key', 0.01);

    equal(expired, 2);
  });

  it('assert :: share in-flight resolutions', async () => {
    let resolutions = 0;

    const cache = new Cache.Async<string, string>({
      onResolve: async () => {
        resolutions++;
        await setTimeout(10);
        return 'value';
      }
    });

    const first = cache.get('key', 30);
    const second = cache.get('key', 30);

    equal(first, second);
    equal(await first, 'value');
    equal(await second, 'value');
    equal(resolutions, 1);
  });

  it('assert :: apply ttl per read', async () => {
    let resolutions = 0;

    const cache = new Cache.Async<string, number>({
      onResolve: () => ++resolutions
    });

    const initial = await cache.get('key', 30);

    await setTimeout(20);

    const shared = await cache.get('key', 30);
    const expired = await cache.get('key', 0.01);

    equal(initial, 1);
    equal(shared, 1);
    equal(expired, 2);
  });

  it('assert :: validate values and share resolutions', async () => {
    let resolutions = 0;
    let checks = 0;

    const cache = new Cache.Async<string, number>({
      onResolve: () => {
        return ++resolutions;
      },
      onValidate: (value) => {
        checks++;
        return value > 1;
      }
    });

    const initial = await cache.get('key', 30);
    const first = cache.get('key', 30);
    const second = cache.get('key', 30);

    equal(initial, 1);
    equal(await first, 2);
    equal(await second, 2);

    const fresh = await cache.get('key', 30);

    equal(fresh, 2);
    equal(resolutions, 2);
    equal(checks, 3);
  });

  it('assert :: pass keys to the resolver and validator', async () => {
    const validated: string[] = [];

    const cache = new Cache.Async<string, string>({
      onResolve: (key) => {
        return `value:${key}`;
      },
      onValidate: (value, key) => {
        validated.push(key);
        return value === `value:${key}`;
      }
    });

    const first = await cache.get('first', 30);
    const second = await cache.get('second', 30);

    const cachedFirst = await cache.get('first', 30);
    const cachedSecond = await cache.get('second', 30);

    equal(first, 'value:first');
    equal(second, 'value:second');

    equal(cachedFirst, first);
    equal(cachedSecond, second);

    equal(validated.join(','), 'first,second');
  });

  it('assert :: respect invalidation during validation', async () => {
    let release!: () => void;
    let resolutions = 0;

    const pending = new Promise<boolean>((resolve) => {
      release = () => resolve(true);
    });

    const cache = new Cache.Async<string, string>({
      onResolve: () => (++resolutions === 1 ? 'old' : 'new'),
      onValidate: () => pending
    });

    await cache.get('key', 30);

    const checked = cache.get('key', 30);

    cache.delete('key');

    release();

    const value = await checked;
    const cached = await cache.get('key', 30);

    equal(value, 'new');
    equal(cached, 'new');
  });

  it('assert :: expire values during validation', async () => {
    let release!: () => void;
    let resolutions = 0;

    const pending = new Promise<boolean>((resolve) => {
      release = () => resolve(true);
    });

    const cache = new Cache.Async<string, string>({
      onResolve: () => (++resolutions === 1 ? 'old' : 'new'),
      onValidate: () => pending
    });

    await cache.get('key', 0.01);

    const checked = cache.get('key', 0.01);

    await setTimeout(20);

    release();

    const value = await checked;

    equal(value, 'new');
  });

  it('assert :: propagate validation failures', async () => {
    let fail = true;
    let resolutions = 0;

    const cache = new Cache.Async<string, string>({
      onResolve: () => {
        resolutions++;
        return 'value';
      },
      onValidate: async () => {
        if (fail) {
          throw new Error('validation failed');
        }

        return true;
      }
    });

    await cache.get('key', 30);

    const checked = cache.get('key', 30);

    await rejects(checked, /validation failed/);

    fail = false;

    const cached = await cache.get('key', 30);

    equal(cached, 'value');
    equal(resolutions, 1);
  });

  it('assert :: bypass cache and in-flight resolutions', async () => {
    let value = 0;

    const cache = new Cache.Async<string, number>({
      onResolve: () => ++value
    });

    const first = cache.get('key', 30);
    const bypassed = cache.get('key', 0);

    notEqual(first, bypassed);

    equal(await first, 1);
    equal(await bypassed, 2);

    const cached = await cache.get('key', 30);

    equal(cached, 1);
  });

  it('assert :: bypass cache when ttl is non-positive', async () => {
    let value = 0;
    let checks = 0;

    const cache = new Cache.Async<string, number>({
      onResolve: () => {
        return ++value;
      },
      onValidate: () => {
        checks++;
        return true;
      }
    });

    const first = cache.get('key', 30);
    const bypassed = cache.get('key', -1);

    notEqual(first, bypassed);
    equal(await first, 1);
    equal(await bypassed, 2);

    const bypassedAgain = await cache.get('key', 0);

    equal(bypassedAgain, 3);
    equal(checks, 0);

    const cached = await cache.get('key', 30);

    equal(cached, 1);
    equal(checks, 1);
  });

  it('assert :: retry failed resolutions', async () => {
    let resolutions = 0;

    const cache = new Cache.Async<string, string>({
      onResolve: () => {
        if (++resolutions === 1) {
          throw new Error('failed');
        }

        return 'value';
      }
    });

    const first = cache.get('key', 30);
    const shared = cache.get('key', 30);

    equal(first, shared);

    await rejects(first);

    const retried = cache.get('key', 30);

    notEqual(first, retried);
    equal(await retried, 'value');
  });

  it('assert :: invalidate values and pending resolutions', async () => {
    let release!: () => void;
    let resolutions = 0;

    const pending = new Promise<void>((resolve) => {
      release = resolve;
    });

    const cache = new Cache.Async<string, string>({
      onResolve: async () => {
        if (++resolutions === 1) {
          await pending;
          return 'old';
        }

        return resolutions === 2 ? 'new' : 'cleared';
      }
    });

    const first = cache.get('key', 30);

    cache.delete('key');

    const second = cache.get('key', 30);

    release();

    equal(await first, 'old');
    equal(await second, 'new');

    const cached = await cache.get('key', 30);

    equal(cached, 'new');

    cache.clear();

    const cleared = await cache.get('key', 30);

    equal(cleared, 'cleared');
  });
});
