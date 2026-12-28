# EZ4: Distribution

The Distribution contract defines a CDN distribution service for your application. It uses EZ4's [reflection](../../foundation/reflection/) system to analyze your origins, certificates, aliases, and fallback rules, then generates the infrastructure and runtime bindings required to serve static content globally.

## Getting started

#### Install

```sh
npm install @ez4/distribution @ez4/aws-cloudfront -D
```

#### Create a distribution

Here's a minimal example of a distribution with a default origin, certificate, and rewrite rules.

```ts
import type { Environment } from '@ez4/common';
import type { Cdn } from '@ez4/distribution';

// MySite declaration
export declare class MySite extends Cdn.Service {
  defaultIndex: 'index.html';

  defaultOrigin: Cdn.UseDefaultOrigin<{
    bucket: Environment.Service<MySiteBucket>;
    rewrite: [
      Cdn.UseRewriteRule<{
        from: '/old/*';
        to: '/new/$1';
      }>,
      Cdn.UseRewriteRule<{
        from: '!*.{js|css|txt|png|svg}';
        to: '/';
      }>
    ];
  }>;

  certificate: Cdn.UseCertificate<{
    domain: '*.my-site.tld';
  }>;

  aliases: ['home.my-site.tld'];
}
```

With your distribution defined, EZ4 handles provisioning, certificate wiring, origin routing, and global delivery automatically according to your contract.

## Documentation

- [Distribution service](./docs/distribution-service.md)
- [Distribution origins](./docs/distribution-origins.md)
- [Distribution cache](./docs/distribution-cache.md)
- [Distribution rewrites](./docs/distribution-rewrites.md)
- [Distribution certificates](./docs/distribution-certificates.md)
- [Distribution fallbacks](./docs/distribution-fallbacks.md)

## Examples

- [Get started with CloudFront](../../examples/hello-aws-cloudfront)

## Providers

- [AWS provider](../../providers/aws/aws-cloudfront)

## License

MIT License
