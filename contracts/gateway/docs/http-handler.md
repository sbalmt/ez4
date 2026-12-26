# EZ4: HTTP Handler

HTTP gateway handlers define the **business logic** executed when a route is invoked. A handler receives a fully typed request object, a provider context, and returns a typed response object. Handlers run inside an isolated cloud resource and represent the core execution unit of an HTTP route.

## Handler implementation

Use `Http.Incoming<T>` for validated route input and return a response matching the route declaration.

```ts
export function myHandler(request: Http.Incoming<MyRequest>, { myClient, myVariables }: Service.Context<MyProvider>): MyResponse {
  // Access only the linked context services declared here.
  myClient.doSomething();
  myVariables.myVariable;

  return {
    status: 200,
    body: {
      message: 'Hello HTTP Gateway'
    }
  };
}
```

> Parameter destructuring is recommended because EZ4 uses the named bindings to retain only the linked services needed by the handler. Passing an entire context object or spreading it keeps all linked services available.

## Request fields

Depending on the route definition, the request may include:

- **Identity** - Identity returned by the authorizer.
- **Headers** - Typed HTTP headers.
- **Parameters** - Typed path parameters.
- **Query** - Typed query strings.
- **Body** - Typed JSON or raw string payload.

All fields are validated and transformed according to the declared route schema. See [HTTP requests](./http-requests.md).

## Response fields

- **Status** - Required HTTP status code.
- **Headers** - Optional typed headers.
- **Body** - Optional JSON or scalar payload.

Unknown fields are automatically removed. See [HTTP responses](./http-responses.md).

## Error handling

HTTP handler exceptions are captured and mapped to HTTP responses. See [HTTP errors](./http-errors.md).

## Handler integration

HTTP handlers can use:

- [Gateway middlewares](./gateway-middleware.md)
- [Gateway listeners](./gateway-listener.md)
- [Gateway authorizers](./gateway-authorizer.md)
- [Gateway providers](./gateway-provider.md)

> Services referenced by middleware or lifecycle listeners must be destructured there so EZ4 can retain the required context.

## What's next

- [HTTP routes](./http-routes.md)
- [HTTP requests](./http-requests.md)
- [HTTP responses](./http-responses.md)
- [HTTP errors](./http-errors.md)
- [MCP routes](./mcp-routes.md)
- [WebSocket handler](./ws-handler.md)

## License

MIT License
