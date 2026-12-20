# EZ4: AWS Parameters

AWS Systems Manager Parameter Store provider for [@ez4/vault](../../../contracts/vault/README.md).

```sh
npm install @ez4/aws-parameters -D
```

Each declared secret is stored as `/<service-name>/<secret-name>`, with the secret name converted to kebab case. Secret names must remain distinct after conversion. `SecretType.Raw` uses `String`; `SecretType.Secure` uses `SecureString` with the default AWS managed SSM KMS key. Reads request decryption and are not cached.

Deployments create, update and delete parameters to match the vault declaration. Removing a secret or destroying the vault deletes its parameter. Metadata contains resolved secret values; deployment state stores hashes instead of values. Protect both: hashes can reveal predictable values.

See the [deployment permissions](docs/permission.md).
