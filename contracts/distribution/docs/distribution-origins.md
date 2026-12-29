# EZ4: Distribution Origins

Origins define the application resources that serve distribution requests. A distribution has one default origin and can define additional origins matched by path. Each origin is fully typed, [reflection-driven](../../../foundation/reflection/), and declarative.

## Default origin

A default origin is declared using `Cdn.UseDefaultOrigin`, which accepts a regular or bucket origin without a path.

The default origin handles requests not matched by another origin.

### Bucket origin

```ts
defaultOrigin: Cdn.UseDefaultOrigin<{
  bucket: Environment.Service<SiteBucket>;
  location: '/site';
}>;
```

### Regular origin

```ts
defaultOrigin: Cdn.UseDefaultOrigin<{
  domain: 'origin.example.com';
  protocol: OriginProtocol.Https;
  port: 443;
}>;
```

## Additional origins

Additional origins are declared using `Cdn.UseOrigin` and require a `path` pattern.

```ts
origins: [
  Cdn.UseOrigin<{
    domain: 'api.example.com';
    path: 'api/*';
    protocol: OriginProtocol.Https;
  }>,
  Cdn.UseOrigin<{
    bucket: Environment.Service<AssetsBucket>;
    path: 'assets/*';
    location: '/public';
  }>
];
```

## Origin fields

#### Domain

Domain of a regular HTTP origin.

```ts
domain: 'origin.example.com';
```

#### Bucket

Linked storage service used as a bucket origin.

```ts
bucket: Environment.Service<AssetsBucket>;
```

#### Path

Path pattern selecting this origin. The path is omitted for the default origin.

```ts
path: 'images/*';
```

#### Location (optional)

Prefix appended to requests sent to the origin.

```ts
location: '/public';
```

#### Protocol (optional)

Regular-origin protocol.

```ts
protocol: OriginProtocol.Http;
```

Supported values are `OriginProtocol.Http` and `OriginProtocol.Https`.

#### Port (optional)

Regular-origin port.

```ts
port: 8080;
```

#### Headers (optional)

Headers added to requests sent to a regular origin. Values may use environment variables.

```ts
headers: {
  authorization: 'Bearer token';
  ['x-api-key']: Environment.Variable<'ORIGIN_API_KEY'>;
};
```

#### Cache (optional)

Defines cache behavior for this origin. See [Distribution cache](./distribution-cache.md).

#### Rewrite (optional)

Defines path rewrite or redirect rules for this origin. See [Distribution rewrites](./distribution-rewrites.md).

## What's next

- [Distribution cache](./distribution-cache.md)
- [Distribution rewrites](./distribution-rewrites.md)
- [Distribution service](./distribution-service.md)

## License

MIT License
