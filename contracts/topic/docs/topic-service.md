# EZ4: Topic Service

A topic service defines the **publish/subscribe event stream** interface of an application. It bundles together event schema definitions, subscriptions, shared configuration, environment variables, and the generated topic client. A `Topic.Service` is the top‑level contract that EZ4 uses to generate infrastructure, type‑safe clients, and runtime bindings for event delivery and processing.

## Service labels

Service documentation labels control generated infrastructure descriptions. `@description` is preferred, with `@summary` as fallback. See [declaration labels](../../../documentation/labels.md).

## Service declaration

A topic service is declared by extending `Topic.Unordered<T>` or `Topic.Ordered<T>` (FIFO) and providing the subscriptions that compose the topic.

```ts
declare class MyEvent implements Topic.Event {
  bar: boolean;
  foo: number;
}

export declare class MyTopic extends Topic.Unordered<MyEvent> {
  subscriptions: [
    Topic.UseSubscription<{
      handler: typeof processEvent;
    }>
  ];
}
```

> Each entry in subscriptions is a fully typed definition created using the `Topic.UseSubscription` type helper.

## Service fields

The following fields define the behavior, configuration, and runtime environment of a topic service.

#### Subscriptions

Defines all subscriptions attached to the topic.

- When multiple subscriptions exist, events are delivered to all of them according to the cloud provider policy.
- Topic subscriptions are the primary mechanism for processing published events.
- Each subscription can be either a function subscription or a queue subscription.

```ts
subscriptions: [
  Topic.UseSubscription<{
    service: Environment.Service<MyQueueService>;
  }>,

  Topic.UseSubscription<{
    handler: typeof processEventA;
  }>
];
```

> Use `typeof` because the handler is referenced by type. See the topic [handler](./topic-handler.md) for more details.

#### FIFO Mode (ordered only)

Defines the FIFO mode for ordered topics.

```ts
fifoMode: Topic.UseFifoMode<{
  uniqueId: 'foo';
  groupId: 'bar';
}>;
```

> The given field names must exist in the topic event.

#### Variables (optional)

Declares environment variables that apply to every function subscription attached to the topic.

- Supports both mapped variables and literal values.
- During metadata build, `Environment.Variable<'NAME'>` must resolve to a non-empty value.
- Use `Environment.VariableOrValue<'NAME', Default>` to fallback to `Default` when the environment variable is missing.
- Topic service variables should **not** be accessed via `process.env`.
- Accessible through `Environment.ServiceVariables`.

```ts
variables: {
  variableA: Environment.Variable<'ENV_VAR_NAME'>;
  variableB: 'literal value';
}
```

#### Custom tags (optional)

Declares custom tags for the topic resource.

- Tags are defined as a string-to-string object through `Topic.UseTags`.
- Tags are attached to the topic during deployment and can be updated or removed on later deployments.
- Project deployment tags are merged with service tags; when the same key is defined in both places, the project deployment tag takes precedence.

```ts
tags: Topic.UseTags<{
  Environment: 'production';
  Team: 'platform';
}>;
```

#### Services (optional)

Declares service bindings available to all function subscriptions attached to the topic.

- Each entry represents a service that will be injected into the execution context.
- Useful for exposing shared infrastructure or internal services.
- Strongly typed and validated at compile time.

```ts
services: {
  serviceA: Environment.ServiceVariables;
  serviceB: Environment.Service<ServiceB>;
}
```

### Best practices

- Prefer function subscriptions for lightweight event handlers and queue subscriptions when you need durable queue processing.
- Use ordered topics only when event ordering is required.

## What's next

- [Topic subscriptions](./topic-subscriptions.md)
- [Topic requests](./topic-requests.md)
- [Topic handlers](./topic-handler.md)
- [Topic listener](./topic-listener.md)
- [Topic client](./topic-client.md)

## Examples

- [Get started with topic](../../examples/hello-aws-topic)
- [Importing topic](../../examples/aws-import-topic)

## License

MIT License
