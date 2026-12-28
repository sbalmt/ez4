<p align="center">
  <img src="./assets/logo.svg" alt="EZ4 Logo" width="128"/>
</p>

<div align="center">
  <h1>Develop & Deploy 🚀</h1>
</div>

<div align="center">
A collection of high‑quality, reflection‑driven components that make it EZ4 developers to build modern applications on top of AWS with NodeJS and TypeScript.
</div>

## Why EZ4

Most engineering teams strive to build solid foundations and deliver value when building production‑ready cloud applications. EZ4's mission is to provide all the tools needed to achieve this with as little friction as possible. It gives you a **single unified model** to declare infrastructure, connect services, validate payloads, and deploy everything... without YAML, boilerplate, or scattered configuration.

## Features

EZ4 treats your TypeScript code as the source of truth for both infrastructure and runtime.

- **Base contracts** to declare serverless infrastructure resources.
- **Built‑in serverless clients** to consume infrastructure resources.
- **Automatic connection and permissioning** between resources.
- **Strongly typed validation system** for inputs, schemas, and payloads.
- **Reflection‑driven architecture** to provision infrastructure.
- **One command to deploy** infrastructure and source code.
- **One command for local emulation** and testing.

## Components

Each component exposes a **contract**, a strongly typed interface that describes how the resource is created, configured, and consumed. Contracts are **provider‑agnostic**, **composable**, **type‑safe**, and **reflection‑driven**. They describe both the infrastructure and the runtime behavior of a component, allowing EZ4 to generate cloud resources and local clients from the same source of truth.

| Contract                                                              | Local Provider                                  | AWS Provider                                                                     | Raw Provider                        |
| --------------------------------------------------------------------- | ----------------------------------------------- | -------------------------------------------------------------------------------- | ----------------------------------- |
| [Gateway](./contracts/gateway/docs/http-service.md)                   | [Gateway](./providers/local/local-gateway/)     | [API Gateway](./providers/aws/aws-gateway/)                                      | N/A                                 |
| [Database](./contracts/database/docs/database-service.md)             | [Database](./providers/local/local-database/)   | [DynamoDB](./providers/aws/aws-dynamodb/), [Aurora](./providers/aws/aws-aurora/) | [Postgres](./providers/raw/raw-pg/) |
| [Cache](./contracts/cache/)                                           | [Cache](./providers/local/local-cache/)         | [Valkey](./providers/aws/aws-valkey/)                                            | [Redis](./providers/raw/raw-redis/) |
| [Scheduler](./contracts/scheduler/docs/scheduler-service.md)          | [Scheduler](./providers/local/local-scheduler/) | [Scheduler](./providers/aws/aws-scheduler/)                                      | N/A                                 |
| [Storage](./contracts/storage/docs/storage-service.md)                | [Storage](./providers/local/local-storage/)     | [Bucket](./providers/aws/aws-bucket/)                                            | N/A                                 |
| [Topic](./contracts/topic/docs/topic-service.md)                      | [Topic](./providers/local/local-topic/)         | [Topic](./providers/aws/aws-topic/)                                              | N/A                                 |
| [Queue](./contracts/queue/docs/queue-service.md)                      | [Queue](./providers/local/local-queue/)         | [Queue](./providers/aws/aws-queue/)                                              | N/A                                 |
| [Vault](./contracts/vault/docs/vault-service.md)                      | [Vault](./providers/local/local-vault/)         | [Parameters](./providers/aws/aws-parameters/)                                    | N/A                                 |
| [Distribution](./contracts/distribution/docs/distribution-service.md) | N/A                                             | [CloudFront](./providers/aws/aws-cloudfront/)                                    | N/A                                 |
| [Email](./contracts/email/)                                           | N/A                                             | [Email](./providers/aws/aws-email/)                                              | N/A                                 |
| [Validation](./contracts/validation/)                                 | N/A                                             | N/A                                                                              | N/A                                 |
| [Factory](./contracts/factory/)                                       | N/A                                             | N/A                                                                              | N/A                                 |

## Getting started

Read the [quick start](./documentation/quick-start.md) guide and explore the examples to begin.

- [Get started with API Gateway](./examples/hello-aws-gateway)
- [Get started with MCP server](./examples/aws-mcp-server)
- [Get started with CloudFront](./examples/hello-aws-cloudfront)
- [Get started with DynamoDB](./examples/hello-aws-dynamodb)
- [Get started with Aurora RDS](./examples/hello-aws-aurora)
- [Get started with Cache](./examples/hello-aws-cache)
- [Get started with Scheduler](./examples/hello-aws-scheduler)
- [Get started with Queue](./examples/hello-aws-queue)
- [Get started with Topic](./examples/hello-aws-topic)
- [Get started with Email](./examples/hello-aws-email)
- [Get started with Vault](./examples/hello-aws-vault)
- [API Gateway authorizer](./examples/aws-gateway-authorizer)
- [API Gateway websocket](./examples/aws-gateway-websocket)
- [Aurora RDS CRUDL](./examples/aws-aurora-crudl)
- [DynamoDB CRUDL](./examples/aws-dynamodb-crudl)
- [DynamoDB streams](./examples/aws-dynamodb-streams)
- [Schedule manager](./examples/aws-schedule-manager)
- [Storage manager](./examples/aws-storage-manager)
- [Storage events](./examples/aws-storage-events)
- [Importing gateway](./examples/aws-import-gateway)
- [Importing queue](./examples/aws-import-queue)
- [Importing topic](./examples/aws-import-topic)
- [Custom provider](./examples/custom-provider)

## What's next

- [Quick start](./documentation/quick-start.md)
- [Configuration](./documentation/configuration.md)
- [Deployment overview](./documentation/deployment.md)
- [Contracts overview](./documentation/contracts.md)
- [Middlewares overview](./documentation/middlewares.md)
- [Listeners overview](./documentation/listeners.md)
- [Architecture overview](./documentation/architecture.md)
- [Labels overview](./documentation/labels.md)
- [Philosophy](./documentation/philosophy.md)

## Requirements

- TypeScript 6.0+
- NodeJS 24.21+

## License

MIT License
