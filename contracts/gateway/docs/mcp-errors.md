# EZ4: MCP Errors

MCP distinguishes protocol errors from tool execution errors. EZ4 maps each category to the correct JSON-RPC or MCP tool result.

## Protocol errors

Throw an `McpError` or one of its specialized variants for protocol-level failures:

- `McpParseError`
- `McpInvalidRequestError`
- `McpMethodNotFoundError`
- `McpInvalidParamsError`
- `McpInternalError`

These errors are returned as JSON-RPC errors with a code, message, and optional data.

## Tool errors

Use `McpToolError` for failures that belong to the tool operation.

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

## Unexpected errors

Unexpected tool exceptions are sanitized.

- The original exception is logged and sent through gateway lifecycle listeners.
- The MCP client receives the generic message `Tool execution failed.`
- Sensitive internal messages are not exposed.

> Keep diagnostic details in the `McpToolError` context when internal observability is required.

## What's next

- [MCP requests](./mcp-requests.md)
- [MCP responses](./mcp-responses.md)
- [MCP routes](./mcp-routes.md)
- [Gateway listeners](./gateway-listener.md)
- [Gateway handlers](./gateway-handler.md)

## License

MIT License
