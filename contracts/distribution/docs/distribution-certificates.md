# EZ4: Distribution Certificates

A distribution certificate associates a custom certificate domain with the distribution. Each certificate declaration is fully typed, [reflection-driven](../../../foundation/reflection/), and declarative.

## Certificate declaration

A certificate is declared using the `Cdn.UseCertificate` type helper, which uses the `Cdn.Certificate` interface under the hood.

```ts
certificate: Cdn.UseCertificate<{
  domain: 'example.com';
}>;
```

> The certificate type is always an extension of the base `Cdn.Certificate` interface.

## Certificate fields

#### Domain

Certificate domain or wildcard domain.

```ts
domain: '*.example.com';
```

Ensure every distribution alias is covered by the certificate domain.

## What's next

- [Distribution service](./distribution-service.md)
- [Distribution origins](./distribution-origins.md)

## License

MIT License
