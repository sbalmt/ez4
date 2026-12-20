# EZ4: Vault

The Vault contract defines named secrets and a read-only client for accessing them through linked services. Secret values can be declared as secure or raw strings.

## Getting started

#### Install

```sh
npm install @ez4/vault -D
```

#### Create a vault

```ts
import type { Environment } from '@ez4/common';
import type { Vault, SecretType } from '@ez4/vault';

export declare class AppVault extends Vault.Service {
  secrets: {
    apiKey: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.Variable<'APP_API_KEY'>;
    }>;
  };
}
```

> Secret values are resolved when metadata is built and included in that metadata. Treat metadata, deployment state, logs, and generated artifacts as potentially sensitive.

#### Read a secret

Link the vault to a service and read its declared secrets through the injected client.

```ts
import type { Environment, Service } from '@ez4/common';
import type { Factory } from '@ez4/factory';
import type { AppVault } from './vault';

interface ApiClient {
  getKey(): Promise<string>;
}

export declare class ApiFactory extends Factory.Service<ApiClient> {
  handler: typeof createApiClient;
  services: {
    vault: Environment.Service<AppVault>;
  };
}

export function createApiClient({ vault }: Service.Context<ApiFactory>): ApiClient {
  return {
    getKey: () => vault.read('apiKey')
  };
}
```

## What's next

- [Vault service](./docs/vault-service.md)
- [Vault secrets](./docs/vault-secrets.md)
- [Vault client](./docs/vault-client.md)

## Providers

This package defines the contract and metadata only. A compatible provider is required to provision storage and supply the runtime client; no vault provider is included yet.

## License

MIT License
