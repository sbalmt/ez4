# EZ4: AWS Parameters

AWS Systems Manager Parameter Store provider for [@ez4/vault](../../../contracts/vault/README.md).

```sh
npm install @ez4/aws-parameters -D
```

Each declared secret is stored as `/<service-name>/<secret-name>`, with the secret name converted to kebab case. Secret names must remain distinct after conversion. `SecretType.Raw` uses `String`; `SecretType.Secure` uses `SecureString` with the default AWS managed SSM KMS key. Reads request decryption and bypass the cache unless a TTL is configured.

To cache reads by default, set `ttl` in the secret declaration. To override that default for one read, pass a TTL in seconds: `vault.read('apiKey', { ttl: 60 })`. Cached values are kept in memory per client, may be stale until the requested TTL expires, and are not shared across runtime environments. Concurrent cacheable reads that need a fetch share an in-flight request. A TTL of zero, a negative number, or `NaN` makes a separate request without reading or changing the cache. A TTL of `Infinity` allows a cached value to be reused indefinitely. Failed reads are not cached.

Deployments create, update and delete parameters to match the vault declaration. Removing a secret or destroying the vault deletes its parameter. In-memory metadata contains resolved secret values; the Parameter resource's deployment state stores hashes instead of values. Protect the state: hashes can reveal predictable values.

See the [deployment permissions](docs/permission.md).
