# AWS MCP Server

This example showcases a stateless MCP server deployed as an AWS API Gateway HTTP endpoint. It exposes `add` and `echo` tools using JSON-RPC request and response messages.

## Getting started

Create a `local.env` file using the contents of `example.env` and fill in the AWS credentials.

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
  "servers": {
    "ez4-example": {
      "type": "http",
      "url": "http://localhost:3734/ez4-mcp-server-mcp/mcp"
    }
  }
}
```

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
