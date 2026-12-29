# EZ4: MCP Tools

MCP tools define the operations exposed by an MCP route. Each tool references a typed handler and can declare permissions and client-facing metadata.

## Inline tool

Declare a tool inline with `Http.UseMcpTool`:

```ts
Http.UseMcpTool<{
  name: 'example_tool';
  handler: typeof toolHandler;
}>;
```

## Class-declared tool

A reusable tool can be declared as a class implementing `Http.McpTool`:

```ts
declare class ExampleTool implements Http.McpTool {
  name: 'example_tool';
  handler: typeof toolHandler;
}
```

## Tool fields

#### Name

Stable client-facing tool name.

- When omitted, the handler function name is used.
- Tool names should be unique within the route.
- Use explicit names when clients require stable identifiers.

```ts
name: 'example_tool';
```

#### Handler

Main entry-point function for the tool.

- Runs in the MCP route cloud resource.
- Receives validated arguments and optional authorizer identity.
- Returns text content and optional structured output.

```ts
handler: typeof toolHandler;
```

> Use `typeof` because the tool handler is referenced by type. See the [MCP handler](./mcp-handler.md) for tool-specific implementation details.

#### Permissions

Tool permissions control discovery and invocation:

```ts
Http.UseMcpTool<{
  name: 'example_tool';
  permissions: ['resource:read'];
  handler: typeof toolHandler;
}>;
```

A tool missing any required permission is omitted from `tools/list` and treated as unknown during `tools/call`.

#### Labels

Tool metadata can be declared inline before `Http.UseMcpTool`:

```ts
/**
 * @title Search Resource
 * @description Find resources matching the provided criteria.
 */
Http.UseMcpTool<{
  name: 'example_tool';
  handler: typeof toolHandler;
}>;
```

Class-declared tools can declare the same labels on the tool class:

```ts
/**
 * @title Search Resource
 * @description Find resources matching the provided criteria.
 */
declare class SearchResourceTool implements Http.McpTool {
  name: 'example_tool';
  handler: typeof toolHandler;
}
```

Handler labels remain the fallback:

```ts
/**
 * @title Example tool
 * @description Find resources matching the provided criteria.
 */
export function toolHandler(request: Http.Incoming<ToolRequest>): ToolResponse {}
```

- Use `@title` for the tool's display title.
- Use `@description` for the tool description.
- `@summary` remains available as a description fallback when `@description` is omitted.

## What's next

- [MCP routes](./mcp-routes.md)
- [MCP handler](./mcp-handler.md)
- [MCP requests](./mcp-requests.md)
- [MCP responses](./mcp-responses.md)
- [MCP errors](./mcp-errors.md)

## License

MIT License
