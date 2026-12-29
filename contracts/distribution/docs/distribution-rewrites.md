# EZ4: Distribution Rewrites

Rewrite rules match request paths on an origin and rewrite or redirect them to another path. Each rule is fully typed, [reflection-driven](../../../foundation/reflection/), and declarative.

## Rewrite declaration

A rewrite rule is declared using the `Cdn.UseRewriteRule` type helper, which uses the `Cdn.RewriteRule` interface under the hood.

```ts
rewrite: [
  Cdn.UseRewriteRule<{
    from: '/old/*';
    to: '/new/$1';
  }>,
  {
    from: '/legacy/*';
    to: 'https://docs.example.com/$1';
    status: 301;
  }
];
```

Rules can be attached to regular or bucket origins.

Rules are evaluated in declaration order. The first matching rule is applied and evaluation stops; later rules are not processed.

> Place specific rules before broad catch-all or SPA fallback rules.

## Rewrite fields

#### From

Path pattern to match. Patterns support:

- `*` for a path capture.
- `{one|two}` for alternatives.
- `!` at the beginning of a segment for negation.

Matches image paths ending in `.png` or `.jpg`.

```ts
from: '/images/*.{png|jpg}';
```

Matches paths that do not end in `.css`.

```ts
from: '!*.css';
```

#### To

Result path:

```ts
from: '/images/*';
to: '/assets/$1';
```

Absolute HTTP(S) URL:

```ts
from: '/docs/*';
to: 'https://docs.example.com/$1';
```

Each `*` capture in `from` is available in `to` as `$1`, `$2`, and so on. Relative targets are normalized with a leading `/`.

Multiple captures are supported:

```ts
from: '/teams/*/files/*';
to: '/assets/$1/files/$2';
```

#### Status (optional)

When omitted, the request is rewritten internally. When set, the response is an HTTP redirect.

```ts
status: 302;
```

Supported redirect status codes are `301` and `302`. Absolute `to` URLs also produce redirects and default to `302` when `status` is omitted.

## Pattern examples

Matches paths beginning with `/path/`.

```ts
from: '/path/*';
```

Matches `/path/` paths ending with `.ext`.

```ts
from: '/path/*.ext';
```

Matches files ending in either supported extension.

```ts
from: '/*.{ext1|ext2}';
```

Negates paths ending in `.ext`.

```ts
from: '/!*.ext';
to: '/index.html';
```

## What's next

- [Distribution origins](./distribution-origins.md)
- [Distribution service](./distribution-service.md)

## License

MIT License
