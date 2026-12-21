import type { Cache } from '@ez4/cache';

export declare class TestCache extends Cache.Service {
  engine: Cache.UseEngine<{
    name: 'test';
  }>;
}
