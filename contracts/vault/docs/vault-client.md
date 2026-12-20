# EZ4: Vault Client

The vault client provides read-only access to declared secrets through a linked service. Its API is provider-agnostic and accepts only names declared by the vault.

## Client API

The client API provides a unified, provider-agnostic way to read values from the vault.

#### Read a secret

Any service linked to the vault can read its declared secrets using the injected client.

```ts
import type { Service } from '@ez4/common';
import type { ApiFactory } from './factory';

export async function readApiKey({ vault }: Service.Context<ApiFactory>): Promise<string> {
  return vault.read('apiKey');
}
```

> `read` returns a `Promise<string>` and rejects if the value cannot be read. A provider may cache values, so freshness and rotation behavior depend on the provider.

See the [vault service](./vault-service.md) for linking the vault to another service.

## What's next

- [Vault service](./vault-service.md)
- [Vault secrets](./vault-secrets.md)

## License

MIT License
