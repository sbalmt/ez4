# EZ4: MCP Errors

MCP gateway errors are automatically mapped to JSON-RPC errors or tool results. Handlers may throw a typed `McpError`, use `McpToolError`, or use an exception configured in `mcpErrors`.

## Protocol errors

`McpError` represents a protocol-level failure.

- `McpParseError`
- `McpInvalidRequestError`
- `McpMethodNotFoundError`
- `McpInvalidParamsError`
- `McpInternalError`

The configured MCP response contains the error code, message, and optional context.

## Tool errors

`McpToolError` represents a tool execution failure.

```ts
throw new McpToolError('Unable to perform the operation.', {
  code: 'OPERATION_FAILED'
});
```

Tool errors are returned as a successful `tools/call` result with:

```ts
{
  isError: true,
  content: [
    {
      type: 'text',
      text: 'Unable to perform the operation.'
    }
  ]
}
```

## Error mapping

Route-level `mcpErrors` may allowlist exception types whose messages are safe for MCP clients.

```ts
mcpErrors: [ResourceNotFoundError, ResourceConflictError];
```

- `McpToolError` does not need to be listed.
- Mapped exceptions expose their original message as tool result text.
- Mapped exceptions return `isError: true`; they are not protocol errors.
- Unmapped exceptions become sanitized tool errors.

> See [MCP routes](./mcp-routes.md) for error mapping configuration.

## Unexpected errors

Unexpected tool exceptions are captured automatically:

- The client receives the generic message `Tool execution failed.`
- Sensitive internal messages are not exposed unless explicitly represented by a mapped error.
- The exception is logged and sent through lifecycle listeners.

## What's next

- [MCP requests](./mcp-requests.md)
- [MCP responses](./mcp-responses.md)
- [MCP routes](./mcp-routes.md)
- [Gateway listeners](./gateway-listener.md)
- [Gateway handlers](./gateway-handler.md)

## License

MIT License
