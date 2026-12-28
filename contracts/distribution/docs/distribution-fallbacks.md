# EZ4: Distribution Fallbacks

Fallbacks map origin responses with specific error status codes to another location. Each fallback is fully typed, [reflection-driven](../../../foundation/reflection/), and declarative.

For SPA routing, prefer [rewrite rules](./distribution-rewrites.md) because they route non-asset requests before an origin response. Use fallbacks when the behavior must be triggered by an actual origin error status, such as `404`.

## Fallback declaration

A fallback is declared using the `Cdn.UseFallback` type helper, which uses the `Cdn.Fallback` interface under the hood.

```ts
fallbacks: [
  Cdn.UseFallback<{
    code: 404;
    location: '/index.html';
    ttl: 300;
  }>
];
```

> The fallback type is always an extension of the base `Cdn.Fallback` interface.

## Fallback fields

#### Code

Origin HTTP status code that activates the fallback.

```ts
code: 404;
```

#### Location

Fallback request location.

```ts
location: '/index.html';
```

#### TTL (optional)

Cache time in seconds for the fallback response.

```ts
ttl: 300;
```

## What's next

- [Distribution service](./distribution-service.md)
- [Distribution cache](./distribution-cache.md)

## License

MIT License
