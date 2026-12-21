# EZ4: Vault Service

A vault service defines the **secret storage** interface of an application. It brings together named secret declarations, optional tags, and a typed, read-only client. A `Vault.Service` is the top-level contract that a compatible provider uses to provision storage and supply runtime bindings for accessing secrets.

## Service declaration

Declare a vault by extending `Vault.Service` and defining its secrets.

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

## Service fields

The following fields define the secrets and optional configuration of a vault service.

#### Secrets

Defines the named secrets exposed by the vault client.

- Each secret has a type and an initial string value.
- Secret names determine which keys the client can read.

```ts
secrets: {
  region: Vault.UseSecret<{
    type: SecretType.Raw;
    value: 'example-region';
  }>;
}
```

> See [vault secrets](./vault-secrets.md) for declaration forms, value sources, and security considerations.

#### Custom tags (optional)

Declares custom tags for the vault.

- Tags are defined as a string-to-string object through `Vault.UseTags`.
- Providers can use these tags when provisioning resources.
- Do not put secret values in tags.

```ts
tags: Vault.UseTags<{
  Environment: 'production';
  Team: 'platform';
}>;
```

## Service bindings

Link the vault through another service's `services` property to access its client. Vaults do not declare their own linked services, variables, or options.

```ts
services: {
  vault: Environment.Service<AppVault>;
}
```

> See the [vault client](./vault-client.md) for a complete usage example.

## What's next

- [Vault secrets](./vault-secrets.md)
- [Vault client](./vault-client.md)

## License

MIT License
