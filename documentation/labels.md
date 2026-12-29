# EZ4: Declaration Labels

EZ4 reflects JSDoc labels from services and handler declarations into contract metadata. Labels provide additional documentation and protocol-specific information without adding runtime fields to request or response types.

## Common labels

The following labels are commonly available across contracts:

- `@description` - Detailed description of the declaration.
- `@summary` - Short human-readable summary.

```ts
/**
 * @summary Process order events
 * @description Validate and process incoming order events before forwarding them to the fulfillment service.
 */
export function processOrder() {
  // ...
}
```

Repeated instances of the same label are combined into one string using newlines.

## Infrastructure descriptions

Cloud providers use declaration labels when assigning infrastructure descriptions.

- `@description` is preferred.
- `@summary` is used as a fallback when `@description` is omitted.

This applies to service, handler, authorizer, subscription, target, and event descriptions where the provider supports a description field.

## Protocol labels

Contracts may define additional labels for their own output:

- Gateway HTTP/WS documentation uses `@summary` and `@description`.
- MCP uses `@title`, `@description`, `@instructions`, and may fallback to `@summary` for descriptions.

Unknown labels are preserved in metadata so future documentation or provider tooling can use them.

## What's next

- [Quick start](./quick-start.md)
- [Configuration](./configuration.md)
- [Deployment overview](./deployment.md)
- [Contracts overview](./contracts.md)
- [Listeners overview](./listeners.md)
- [Middlewares overview](./middlewares.md)
- [Architecture overview](./architecture.md)
- [Philosophy](./philosophy.md)

## License

MIT License
