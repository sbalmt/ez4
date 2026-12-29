# AWS API Gateway: Authorizer

This example showcases how to set and use API Gateway authorizers.

Both private routes require the `routes:private` permission, which is granted by the header and query authorizers after successful authentication.

## Getting started

Create a `local.env` following the contents of `example.env` file in the example's root directory, and fill it with the AWS credentials.

#### Install

```sh
npm install
```

#### Emulate

```sh
npm run serve
```

> This action will run a local version of the project.

#### Deploy

```sh
npm run deploy
```

> This action will create resources on the given AWS account.

#### Destroy

```sh
npm run destroy
```

> This action will delete all the previously created resources on the given AWS account.

## License

MIT License
