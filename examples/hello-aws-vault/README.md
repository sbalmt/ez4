# Hello: AWS Vault

This example showcases how to store a secret in AWS Systems Manager Parameter Store and read it using a Vault client.

## Getting started

Create a `local.env` following the contents of the `example.env` file in the example's root directory, and fill it with the AWS credentials and a non-empty `SUPER_SECRET_API_KEY`. Use a test value and keep `local.env` private.

The AWS deployment identity needs permissions for API Gateway, Lambda, IAM, and Parameter Store. See the [Parameter Store permissions](../../providers/aws/aws-parameters/docs/permission.md).

#### Install

```sh
npm install
```

#### Emulate

```sh
npm run serve
```

> This action runs the API and vault locally using the values in `local.env`, without accessing Parameter Store.

#### Deploy

```sh
npm run deploy
```

> This action will create resources on the given AWS account, which may incur charges.

Use `npm run output` to find the API URL, then request `GET /secret-status`. The endpoint is not authenticated and reports whether the secret is configured without returning its value.

The secret has a default cache TTL of 60 seconds. To bypass the cache, use `vault.read('apiKey', { ttl: 0 })`. Cached values can remain stale until the TTL expires.

#### Destroy

```sh
npm run destroy
```

> This action will delete the resources created by the example, including the parameter.

## License

MIT License
