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

> `read` returns a `Promise<string>` and rejects if the value cannot be read.

To permit a cached value, pass a TTL in seconds:

```ts
const apiKey = await vault.read('apiKey', { ttl: 60 });
```

Each read's TTL limits the age of the value it can return. If omitted, the secret's default TTL is used; without a default, the cache is bypassed. A read-level TTL overrides the default: zero, a negative number, or `NaN` bypasses the cache without changing it, while `Infinity` allows a cached value to be reused indefinitely. Cached values can remain stale until the TTL expires, so choose it based on your rotation requirements.

See the [vault service](./vault-service.md) for linking the vault to another service.

## What's next

- [Vault service](./vault-service.md)
- [Vault secrets](./vault-secrets.md)

## License

MIT License
