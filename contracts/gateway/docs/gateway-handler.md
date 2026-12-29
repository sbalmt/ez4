# EZ4: Gateway Handler

Gateway handlers define the **business logic** executed when a route or tool is invoked. Each protocol provides its own typed request and response contract, while sharing provider context, middleware composition, and lifecycle listeners.

Choose the handler documentation for the protocol you are using:

- [HTTP handler](./http-handler.md)
- [WebSocket handler](./ws-handler.md)
- [MCP handler](./mcp-handler.md)

## Handler middlewares

HTTP, WebSocket, and MCP handlers can be wrapped with ordered [middleware](./gateway-middleware.md). Gateway default middleware executes before route-specific middleware.

> Context references are inferred from parameter destructuring. Destructuring keeps only the named services; accepting the context without destructuring or using a spread keeps all linked services available. Services used only by a [middleware](../../../documentation/middlewares.md) or lifecycle listener must be destructured there as well; otherwise, when they are absent from the handler destructuring, they can be omitted from the bundle.

## Handler listener

Gateway handlers can attach a lifecycle [listener](./gateway-listener.md) to observe validation and execution events. Listeners do not wrap or control handler execution.

## What's next

- [HTTP routes](./http-routes.md)
- [HTTP handler](./http-handler.md)
- [MCP routes](./mcp-routes.md)
- [MCP tools](./mcp-tools.md)
- [WebSocket routes](./ws-routes.md)
- [WebSocket handler](./ws-handler.md)
- [Gateway authorizers](./gateway-authorizer.md)
- [Gateway listener](./gateway-listener.md)
- [Gateway middlewares](./gateway-middleware.md)
- [Gateway providers](./gateway-provider.md)
- [Gateway defaults](./gateway-defaults.md)

## License

MIT License
