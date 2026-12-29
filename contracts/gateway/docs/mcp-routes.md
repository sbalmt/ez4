# EZ4: MCP Routes

MCP routes expose typed tools through a Model Context Protocol endpoint. Each route is fully typed, [reflection-driven](../../../foundation/reflection/), and declarative. EZ4 uses the route contract to generate the tool catalog, JSON schemas, protocol handling, and cloud resources automatically.

## Route declaration

An MCP route is declared inside an `Http.Service` using the `Http.UseMcpRoute` type helper. The route must use the HTTP `POST` method.

```ts
export declare class MyServer extends Http.Service {
  name: 'MCP Service';

  routes: [
    Http.UseMcpRoute<{
      name: 'mcp';
      path: 'POST /mcp';
      authorizer: typeof authorizeHandler;
      middlewares: [typeof routeMiddleware];
      listener: typeof serverListener;
      tools: [
        Http.UseMcpTool<{
          name: 'add';
          handler: typeof addHandler;
        }>,
        Http.UseMcpTool<{
          name: 'echo';
          handler: typeof echoHandler;
        }>
      ];
    }>
  ];
}
```

> The route type is an extension of the base `Http.McpRoute` interface. MCP uses HTTP as its transport, so gateway authorization, middleware, lifecycle, CORS, and deployment configuration continue to apply.

## Route fields

The MCP route supports the same shared fields as an [HTTP route](./http-routes.md), including permissions, authorization, middleware, lifecycle, variables, runtime, deployment, CORS, and VPC configuration.

MCP transport paths also support a terminal `{*}` catch-all with the same constraints: it must occur once, at the end of the path, and does not create a request path parameter.

#### Name

Stable MCP server name and generated handler identifier.

- Used to name the generated MCP handler.
- Used as `serverInfo.name` during MCP initialization.
- Changing the route path does not rename the MCP server or generated handler.

```ts
name: 'app-mcp';
```

#### MCP errors (optional)

Allowlist exception types whose messages are safe to return as MCP tool errors.

```ts
mcpErrors: [ResourceNotFoundError, ResourceConflictError];
```

> See [MCP errors](./mcp-errors.md) for error mapping behavior.

## Route labels

MCP metadata belongs to the route rather than the HTTP service. This keeps labels specific to each MCP endpoint when a service also contains regular API routes.

### Inline route

Place the labels immediately before `Http.UseMcpRoute`:

```ts
routes: [
  /**
   * @title My MCP Server
   * @description Example MCP server exposing application tools.
   * @instructions Use the available tools to inspect and update application data.
   */
  Http.UseMcpRoute<{
    name: 'app-mcp';
    path: 'POST /mcp';
    tools: [ApplicationTool];
  }>
];
```

### Named route

Place the labels on the route declaration:

```ts
/**
 * @title My MCP Server
 * @description Example MCP server exposing application tools.
 * @instructions Use the available tools to inspect and update application data.
 */
declare class ApplicationMcpRoute implements Http.McpRoute<ApplicationTool> {
  name: 'app-mcp';
  path: 'POST /mcp';
  tools: [ApplicationTool];
}

export declare class MyServer extends Http.Service {
  routes: [HttpApiRoute, ApplicationMcpRoute];
}
```

Use these labels to control what MCP clients receive:

- `@title` - Display title.
- `@description` - Server description.
- `@instructions` - Usage guidance sent during initialization.
- `@summary` - Description fallback in gateway and resource contexts.
- When `@title` is omitted, the service `displayName` is used as the fallback.
- Route labels take precedence over service labels.

## Route tools

Each route references one or more tools. See [MCP tools](./mcp-tools.md) for inline and class-declared tool contracts, permissions, and labels.

## Transport behavior

MCP routes use HTTP.

- `POST` requests carry JSON-RPC messages.
- Notifications return `202` without a response body.
- Protocol and tool results return JSON-RPC responses.
- Dynamic `listChanged` capability is not advertised unless the deployment transport can notify connected clients.
- MCP clients may need to reconnect or reinitialize after a deployment that changes the tool catalog.

> Raw WebSocket URLs are not a replacement transport for MCP routes.

## What's next

- [HTTP service](./http-service.md)
- [MCP requests](./mcp-requests.md)
- [MCP tools](./mcp-tools.md)
- [MCP responses](./mcp-responses.md)
- [MCP errors](./mcp-errors.md)
- [MCP handler](./mcp-handler.md)
- [Gateway handlers](./gateway-handler.md)
- [Gateway authorizers](./gateway-authorizer.md)
- [Gateway listener](./gateway-listener.md)
- [Gateway middlewares](./gateway-middleware.md)
- [Gateway providers](./gateway-provider.md)

## License

MIT License
