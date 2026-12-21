import type { Http } from '@ez4/gateway';
import type { checkSecretHandler } from './endpoints/check-secret';

/**
 * API that reads a secret through a linked vault.
 */
export declare class Api extends Http.Service {
  name: 'Hello AWS Vault';

  /**
   * Report whether the secret can be read without returning its value.
   */
  routes: [
    Http.UseRoute<{
      path: 'GET /secret-status';
      handler: typeof checkSecretHandler;
    }>
  ];
}
