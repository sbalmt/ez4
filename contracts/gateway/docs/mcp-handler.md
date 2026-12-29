# EZ4: MCP Handler

MCP tool handlers define the **business logic** executed when a client invokes a tool. A handler receives a typed MCP request, optional provider context, and returns text content with optional structured output.

## Handler implementation

```ts
export function addHandler(request: Http.Incoming<AddRequest>, { myClient }: Service.Context<MyProvider>): AddResponse {
  const { first, second } = request.arguments;

  myClient.doSomething();

  return {
    content: [
      {
        text: `${first + second}`
      }
    ],
    output: {
      result: first + second
    }
  };
}
```

> Parameter destructuring is recommended because EZ4 uses the named bindings to retain only the linked services needed by the handler. Passing an entire context object or spreading it keeps all linked services available.

> MCP tool handlers use the context declared by their [HTTP service](./http-service.md) or [provider](./gateway-provider.md).

## Handler labels

Use JSDoc labels to describe the tool exposed to MCP clients:

```ts
/**
 * @title Add Numbers
 * @description Add two numbers and return their sum.
 */
export function addHandler(request: Http.Incoming<AddRequest>): AddResponse {
  // ...
}
```

- `@title` supplies the tool display title.
- `@description` supplies the tool description.
- `@summary` remains available as a description fallback when `@description` is omitted.

## Request and response

- Request arguments and identity are validated before the handler runs. See [MCP requests](./mcp-requests.md).
- Text content and structured output are transformed before returning the MCP result. See [MCP responses](./mcp-responses.md).
- Protocol and tool errors use different MCP response formats. See [MCP errors](./mcp-errors.md).

## Handler integration

MCP handlers can use:

- [Gateway middlewares](./gateway-middleware.md)
- [Gateway listeners](./gateway-listener.md)
- [Gateway authorizers](./gateway-authorizer.md)
- [Gateway providers](./gateway-provider.md)

## What's next

- [MCP routes](./mcp-routes.md)
- [MCP tools](./mcp-tools.md)
- [MCP requests](./mcp-requests.md)
- [MCP responses](./mcp-responses.md)
- [MCP errors](./mcp-errors.md)
- [HTTP handler](./http-handler.md)
- [WebSocket handler](./ws-handler.md)

## License

MIT License
