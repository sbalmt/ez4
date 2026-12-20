# EZ4: Vault Secrets

Secrets are named string values declared on a vault service. Each secret specifies its storage type and initial value.

## Secret declaration

Declare secrets inline with `Vault.UseSecret`:

```ts
import type { Environment } from '@ez4/common';
import type { Vault, SecretType } from '@ez4/vault';

export declare class AppVault extends Vault.Service {
  secrets: {
    apiKey: Vault.UseSecret<{
      type: SecretType.Secure;
      value: Environment.Variable<'APP_API_KEY'>;
      ttl: 60;
    }>;
    region: Vault.UseSecret<{
      type: SecretType.Raw;
      value: 'example-region';
    }>;
  };
}
```

#### Using class

A declared class must implement `Vault.Secret`:

```ts
declare class ApiKey implements Vault.Secret {
  type: SecretType.Secure;
  value: Environment.Variable<'APP_API_KEY'>;
}

export declare class AppVault extends Vault.Service {
  secrets: {
    apiKey: ApiKey;
  };
}
```

#### Using interface

A secret interface must extend `Vault.Secret`:

```ts
interface ApiKey extends Vault.Secret {
  type: SecretType.Secure;
  value: Environment.Variable<'APP_API_KEY'>;
}
```

## Secret fields

#### Type

Defines how the provider should store the string.

- `SecretType.Secure` requests secure storage.
- `SecretType.Raw` declares a raw string.

The storage implementation and protection of secure values depend on the provider.

#### Value

Defines the initial value as a non-empty string literal or an environment variable resolved during metadata build.

- Supports both literal values and mapped environment variables.
- During metadata build, `Environment.Variable<'NAME'>` must resolve to a non-empty value.
- Use `Environment.VariableOrValue<'NAME', Default>` to fall back to `Default` when the environment variable is missing.
- An empty value is not accepted.

```ts
secrets: {
  apiKey: Vault.UseSecret<{
    type: SecretType.Secure;
    value: Environment.Variable<'APP_API_KEY'>;
  }>;
  region: Vault.UseSecret<{
    type: SecretType.Raw;
    value: Environment.VariableOrValue<'APP_REGION', 'example-region'>;
  }>;
  label: Vault.UseSecret<{
    type: SecretType.Raw;
    value: 'example-label';
  }>;
}
```

> **Security:** Resolved values, including secure values, are included in the in-memory contract metadata.

#### TTL (optional)

Set `ttl` to a number of seconds to define the default maximum age of cached reads for that secret. If omitted, reads bypass the cache by default. A read can override this default, including with `0` to bypass the cache without changing it.

Cached values may remain stale until the TTL expires; choose the TTL based on your rotation requirements.

## What's next

- [Vault service](./vault-service.md)
- [Vault client](./vault-client.md)

## License

MIT License
