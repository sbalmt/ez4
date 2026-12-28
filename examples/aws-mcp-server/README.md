# AWS MCP Server

This example showcases an authenticated MCP server declared with `Http.McpRoute`. It exposes typed `add`, `echo`, and `error` tools, with EZ4 generating the MCP catalog, protocol handling, and JSON Schema metadata.

## Getting started

Create a `local.env` file using the contents of `example.env`, fill in the AWS credentials, and keep or replace `MCP_API_KEY`.

### Install

```sh
npm install
```

### Emulate

```sh
npm run serve
```

To use it from VS Code, add this server configuration:

```json
{
  "mcpServers": {
    "ez4-example": {
      "type": "http",
      "url": "http://localhost:3734/ez4-mcp-server-mcp/mcp",
      "headers": {
        "Authorization": "Bearer ez4-mcp-key"
      }
    }
  }
}
```

The authorization header is required for every MCP request. The `echo` tool prefixes its result with the identity returned by the authorizer, making authentication visible in the response. Requests with a missing or invalid token are rejected before tool execution.

The authorizer grants `mcp:tools`, while `add`, `echo`, and `error` require `tools:add`, `tools:echo`, and `tools:error` respectively. Tools without the corresponding permission are omitted from `tools/list` and rejected as unknown during `tools/call`; all route and tool permissions must be present.

The `error` tool throws `McpToolError` by default, which is always safe to expose. Pass `custom: true` to throw the route's allowlisted `CustomError` and demonstrate mapped internal errors. Other unexpected exceptions remain sanitized.

### Deploy

```sh
npm run deploy
```

### Destroy

```sh
npm run destroy
```

## License

MIT License
