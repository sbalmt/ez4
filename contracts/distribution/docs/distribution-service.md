# EZ4: Distribution Service

A distribution service defines the full content delivery interface of an application. It combines a default origin, additional path-based origins, caching, rewrites, fallbacks, aliases, and certificate configuration. A `Cdn.Service` is the top-level contract that EZ4 uses to generate distribution infrastructure and runtime bindings.

## Service labels

Service documentation labels control generated infrastructure descriptions. `@description` is preferred, with `@summary` as fallback. See [declaration labels](../../../documentation/labels.md).

## Service declaration

A distribution is declared by extending `Cdn.Service`.

```ts
import type { Environment } from '@ez4/common';
import type { Cdn } from '@ez4/distribution';

export declare class SiteDistribution extends Cdn.Service {
  defaultIndex: 'index.html';

  aliases: ['www.example.com'];

  certificate: Cdn.UseCertificate<{
    domain: 'example.com';
  }>;

  defaultOrigin: Cdn.UseDefaultOrigin<{
    bucket: Environment.Service<SiteBucket>;
  }>;
}
```

> The default origin handles requests that do not match an additional origin path.

## Service fields

The following fields define the behavior and infrastructure of a distribution service.

#### Default origin

Defines where unmatched requests are sent.

- Declared using the `Cdn.UseDefaultOrigin` type helper.
- Must be a regular HTTP origin or a linked bucket service.
- Does not include a path because it is the fallback route.

```ts
defaultOrigin: Cdn.UseDefaultOrigin<{
  domain: 'origin.example.com';
  protocol: OriginProtocol.Https;
}>;
```

See [Distribution origins](./distribution-origins.md).

#### Origins (optional)

Defines additional path-specific regular or bucket origins.

```ts
origins: [
  Cdn.UseOrigin<{
    domain: 'api.example.com';
    path: 'api/*';
  }>,
  Cdn.UseOrigin<{
    bucket: Environment.Service<AssetsBucket>;
    path: 'assets/*';
  }>
];
```

See [Distribution origins](./distribution-origins.md).

#### Aliases

Lists the custom domains assigned to the distribution.

```ts
aliases: ['www.example.com', 'static.example.com'];
```

Aliases normally require a matching certificate.

#### Certificate (optional)

Associates a custom certificate domain with the distribution.

```ts
certificate: Cdn.UseCertificate<{
  domain: 'example.com';
}>;
```

See [Distribution certificates](./distribution-certificates.md).

#### Default index (optional)

Defines the default index file used for directory-style requests.

```ts
defaultIndex: 'index.html';
```

#### Fallbacks (optional)

Maps origin HTTP status codes to fallback locations.

```ts
fallbacks: [
  Cdn.UseFallback<{
    code: 404;
    location: '/index.html';
    ttl: 300;
  }>
];
```

See [Distribution fallbacks](./distribution-fallbacks.md).

#### Invalidations (optional)

Lists path patterns invalidated during deployment.

- Use narrower patterns to avoid unnecessary cache invalidation.
- If omitted, the distribution invalidates `/*`.

```ts
invalidations: ['/index.html', '/assets/*'];
```

#### Disabled (optional)

Prevents deployment of the distribution.

```ts
disabled: false;
```

## What's next

- [Distribution origins](./distribution-origins.md)
- [Distribution cache](./distribution-cache.md)
- [Distribution rewrites](./distribution-rewrites.md)
- [Distribution certificates](./distribution-certificates.md)
- [Distribution fallbacks](./distribution-fallbacks.md)

## Examples

- [CloudFront](../../../examples/hello-aws-cloudfront)

## Providers

- [AWS provider](../../../providers/aws/aws-cloudfront)

## License

MIT License
