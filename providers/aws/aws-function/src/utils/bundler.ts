import type { BundlerOptions } from '@ez4/bundler';

import { getFunctionBundle as getBundle } from '@ez4/bundler';

export const getFunctionBundle = (provider: string, options: Omit<BundlerOptions, 'external'>) => {
  return getBundle(provider, {
    ...options,
    external: ['@aws-sdk/*']
  });
};
