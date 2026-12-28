# EZ4: Distribution Cache

An origin cache defines TTL behavior, compression, and the headers, cookies, and query parameters included in cache keys. Each cache declaration is fully typed, [reflection-driven](../../../foundation/reflection/), and declarative.

## Cache declaration

A cache is declared using the `Cdn.UseCache` type helper, which uses the `Cdn.Cache` interface under the hood.

```ts
cache: Cdn.UseCache<{
  ttl: 300;
  minTTL: 1;
  maxTTL: 3600;
  compress: true;
  headers: ['authorization'];
  cookies: ['session'];
  queries: ['version'];
}>;
```

> The cache type is always an extension of the base `Cdn.Cache` interface.

## Cache fields

#### TTL

Default cache time in seconds.

```ts
ttl: 300;
```

#### Minimum TTL (optional)

Minimum allowed cache time in seconds.

```ts
minTTL: 1;
```

#### Maximum TTL (optional)

Maximum allowed cache time in seconds.

```ts
maxTTL: 3600;
```

#### Compress (optional)

Enables origin response compression when supported by the provider.

```ts
compress: true;
```

#### Headers (optional)

Header names included in the cache key.

```ts
headers: ['accept-language', 'authorization'];
```

#### Cookies (optional)

Cookie names included in the cache key.

```ts
cookies: ['session', 'locale'];
```

#### Queries (optional)

Query parameter names included in the cache key. When omitted, all query parameters are included.

```ts
queries: ['version', 'format'];
```

## What's next

- [Distribution origins](./distribution-origins.md)
- [Distribution service](./distribution-service.md)

## License

MIT License
