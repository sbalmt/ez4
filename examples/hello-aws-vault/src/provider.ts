import type { Environment } from '@ez4/common';
import type { Http } from '@ez4/gateway';
import type { ApiVault } from './vault';

/**
 * Make the vault client available to API handlers.
 */
export interface ApiProvider extends Http.Provider {
  services: {
    vault: Environment.Service<ApiVault>;
  };
}
