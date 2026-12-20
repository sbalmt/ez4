import type { Service } from '@ez4/common';
import type { Http } from '@ez4/gateway';
import type { ApiProvider } from '../provider';

declare class CheckSecretRequest implements Http.Request {}

declare class CheckSecretResponse implements Http.Response {
  status: 200;
  body: {
    configured: boolean;
  };
}

/**
 * Read the secret using its default TTL without exposing its value in the response.
 */
export async function checkSecretHandler(
  _request: CheckSecretRequest,
  { vault }: Service.Context<ApiProvider>
): Promise<CheckSecretResponse> {
  const apiKey = await vault.read('apiKey');

  return {
    status: 200,
    body: {
      configured: apiKey.length > 0
    }
  };
}
