# EZ4: MCP Responses

MCP tool responses define the **typed shape** of all text content and optional structured output returned to MCP clients. EZ4 reflects the output contract into JSON Schema and removes fields that are not declared in the response type.

## Response declaration

The `Http.McpResponse` interface represents the full structure of an outgoing MCP tool response, ensuring that handlers return strongly typed and [reflection-driven](../../../foundation/reflection/) response data.

#### Using class (preferred)

```ts
declare class AddResponse implements Http.McpResponse {
  content: [
    {
      text: string;
    }
  ];

  output: {
    /**
     * @description Sum of both numbers.
     */
    result: number;
  };
}
```

> The response class is always an implementation of the base `Http.McpResponse` interface.

#### Using interface

```ts
interface AddResponse extends Http.McpResponse {
  content: [
    {
      text: string;
    }
  ];

  output: {
    result: number;
  };
}
```

> The response interface is always an extension of the base `Http.McpResponse` interface.

## Response fields

#### Content

Human- and model-readable text returned by the tool.

```ts
content: [
  {
    text: 'The result is 42.'
  }
];
```

- Returned as MCP text content.
- Defaults to an empty array when omitted.

#### Output (optional)

Machine-readable structured output.

```ts
output: {
  result: 42;
}
```

- Reflected into the MCP tool `outputSchema`.
- Returned as MCP `structuredContent` when an output schema is available.
- Omitted from `structuredContent` when no output schema is declared.

> Keep useful information in both `content` and `output` when clients need text compatibility and structured processing.

## Contract schema

Responses are transformed from the declared output schema to MCP `structuredContent`. EZ4 uses the rich schema system provided by the [@ez4/schema](../../../foundation/schema/) package to reflect tool output metadata and strip fields that do not match the declared response shape.

Learn more about schemas:

- [Object schema](../../../foundation/schema/docs/object-schema.md)
- [Array schema](../../../foundation/schema/docs/array-schema.md)
- [String schema](../../../foundation/schema/docs/string-schema.md)
- [Decimal schema](../../../foundation/schema/docs/decimal-schema.md)
- [Integer schema](../../../foundation/schema/docs/integer-schema.md)
- [Boolean schema](../../../foundation/schema/docs/boolean-schema.md)
- [Enum schema](../../../foundation/schema/docs/enum-schema.md)

## What's next

- [MCP requests](./mcp-requests.md)
- [MCP errors](./mcp-errors.md)
- [MCP routes](./mcp-routes.md)
- [Gateway handlers](./gateway-handler.md)
- [Gateway providers](./gateway-provider.md)

## License

MIT License
