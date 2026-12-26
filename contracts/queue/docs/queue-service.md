# EZ4: Queue Service

A queue service defines the **asynchronous message processing** interface of an application. It bundles together schema definitions, subscriptions, shared configuration, environment variables, and the generated queue client. A `Queue.Service` is the top‑level contract that EZ4 uses to generate infrastructure, type‑safe clients, and runtime bindings for background processing.

## Service declaration

A queue service is declared by extending `Queue.Unordered<T>` or `Queue.Ordered<T>` (FIFO) and providing the subscriptions that compose the queue.

```ts
declare class MyMessage implements Queue.Message {
  foo: number;
  bar: boolean;
}

export declare class MyQueue extends Queue.Unordered<MyMessage> {
  subscriptions: [
    Queue.UseSubscription<{
      handler: typeof processMessage;
    }>
  ];
}
```

> Each entry in subscriptions is a fully typed definition created using the `Queue.UseSubscription` type helper.

## Service labels

Service documentation labels control generated infrastructure descriptions. `@description` is preferred, with `@summary` as fallback. See [declaration labels](../../../documentation/labels.md).

## Service fields

The following fields define the behavior, configuration, and runtime environment of a queue service.

#### Subscriptions

Defines all subscription attached to the queue.

- When multiple subscriptions exist, messages are delivered to one of them according to the cloud provider routing policy.
- Each subscription declares a handler, optional listener, batch, concurrency and other options.

```ts
subscriptions: [
  Queue.UseSubscription<{
    handler: typeof processMessageA;
    batch: 15;
  }>,

  Queue.UseSubscription<{
    handler: typeof processMessageB;
    concurrency: 2;
  }>
];
```

> Use `typeof` because the handler is referenced by type. See the queue [handler](./queue-handler.md) for more details.

#### Dead Letter (optional)

Optional dead‑letter configuration to route failing messages for inspection and retries.

```ts
deadLetter: Queue.UseDeadLetter<{
  maxAttempts: 3; // 3 attempts before going to DLQ.
  retention: 60; // 1 hour retention.
}>;
```

To use an existing queue instead of creating one automatically, reference it through
the `service` field. The retention setting only applies to automatically created
dead-letter queues.

```ts
deadLetter: Queue.UseDeadLetter<{
  service: Environment.Service<MyDeadLetterQueue>;
  maxAttempts: 3;
}>;
```

#### FIFO Mode (ordered only)

Defines the FIFO mode for ordered queues.

```ts
fifoMode: Queue.UseFifoMode<{
  uniqueId: 'foo'; // Optionally specify the deduplication field name.
  groupId: 'bar'; // Specify the group field name.
}>;
```

> The given field names must exist in the queue message.

#### Fair Mode (optional, unordered only)

Defines the fair mode for unordered queues.

```ts
fairMode: Queue.UseFairMode<{
  groupId: 'bar'; // Specify the group field name.
}>;
```

> The given group Id must exist in the queue message.

#### Backoff (optional)

Defines the minimum and maximum delays for the retry behavior of the queue. The backoff can be combined with the `deadLetter` configuration.

- Each retry has the delay increased based on the current attempt and the maximum number attempts.
- In the first retry the delay time is close to the minimum amount specified.
- In the last retry the delay is close to the maximum amount specified.

```ts
backoff: Queue.UseBackoff<{
  minDelay: 5;
  maxDelay: 20;
}>;
```

#### Delay (optional)

Default message delay (in seconds) for messages sent to the queue.

```ts
delay: 30;
```

#### Polling (optional)

Default long‑polling wait time (in seconds) used by the queue runtime.

```ts
polling: 20;
```

#### Retention (optional)

Maximum retention time (in minutes) for all messages in the queue.

```ts
retention: 60;
```

#### Timeout (optional)

Queue visibility timeout (in seconds). This differs from the subscription handler's execution timeout.

```ts
timeout: 90;
```

#### Services (optional)

Declares service bindings available to all subscription handlers attached to the queue.

- Each entry represents a service that will be injected into the execution context.
- Handlers should only use the services they actually depend on.
- Useful for exposing shared infrastructure or internal services.
- Strongly typed and validated at compile time.

```ts
services: {
  serviceA: Environment.ServiceVariables; // For variables service
  serviceB: Environment.Service<ServiceB>; // For contract service
}
```

#### Variables (optional)

Declares environment variables that apply to every handler attached to the queue.

- Supports both mapped variables and literal values.
- During metadata build, `Environment.Variable<'NAME'>` must resolve to a non-empty value.
- Use `Environment.VariableOrValue<'NAME', Default>` to fallback to `Default` when the environment variable is missing.
- Queue service variables should **not** be accessed via `process.env`.
- Accessible through `Environment.ServiceVariables`.

```ts
variables: {
  variableA: Environment.Variable<'ENV_VAR_NAME'>;
  variableB: 'literal value';
}
```

#### Custom tags (optional)

Declares custom tags for the queue resource.

- Tags are defined as a string-to-string object through `Queue.UseTags`.
- Tags are attached to the queue during deployment and can be updated or removed on later deployments.
- Project deployment tags are merged with service tags; when the same key is defined in both places, the project deployment tag takes precedence.

```ts
tags: Queue.UseTags<{
  Environment: 'production';
  Team: 'platform';
}>;
```

### Best practices

- Use dead-letter queues to investigate poison messages rather than adding broad try/catch logic to handlers.
- Prefer unordered/fair mode for high throughput, ordered mode only where ordering matters.

## What's next

- [Queue subscriptions](./queue-subscriptions.md)
- [Queue requests](./queue-requests.md)
- [Queue handlers](./queue-handler.md)
- [Queue listener](./queue-listener.md)
- [Queue client](./queue-client.md)

## Examples

- [Get started with queue](../../examples/hello-aws-queue)
- [Importing queue](../../examples/aws-import-queue)

## License

MIT License
