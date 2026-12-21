import type { Cdn } from '@ez4/distribution';

export declare class TestCdn extends Cdn.Service {
  defaultOrigin: Cdn.UseDefaultOrigin<{ domain: 'example.com' }>;

  // @ts-expect-error Fallbacks must be a tuple.
  fallbacks: string;
}
