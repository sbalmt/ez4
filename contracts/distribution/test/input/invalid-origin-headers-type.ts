import type { Cdn } from '@ez4/distribution';

export declare class TestCdn extends Cdn.Service {
  // @ts-expect-error Headers must be an object.
  defaultOrigin: {
    domain: 'example.com';
    headers: string;
  };
}
