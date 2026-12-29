# EZ4: MCP Requests

MCP tool requests define the **typed shape** of all arguments delivered to a tool handler. EZ4 reflects the request contract into JSON Schema, validates JSON-RPC tool arguments, and injects the route authorizer identity before the handler runs.

## Request declaration

The `Http.McpRequest` interface represents the full structure of an incoming MCP tool request, ensuring that handlers operate on strongly typed, validated, and [reflection-driven](../../../foundation/reflection/) request data.

#### Using class (preferred)

```ts
declare class AddRequest implements Http.McpRequest {
  arguments: {
    /**
     * @description First number.
     */
    first: number;

    /**
     * @description Second number.
     */
    second: number;
  };

  identity: {
    /**
     * @description Authenticated user identifier.
     */
    userId: string;
  };
}
```

> The `arguments` field is required in the reflected request contract and must be an object schema.

#### Using interface

```ts
interface AddRequest extends Http.McpRequest {
  arguments: {
    first: number;
    second: number;
  };
}
```

> The request interface is always an extension of the base `Http.McpRequest` interface.

## Handler request

Use `Http.Incoming<T>` for the complete request passed to the tool handler.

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

> Parameter destructuring is recommended because EZ4 uses the named context bindings to retain only the linked services needed by the handler.

## Request fields

#### Arguments

Tool input sent through `tools/call`.

- Reflected into the MCP tool `inputSchema`.
- Validated and transformed before handler execution.
- Omitted arguments are normalized to an empty object.

#### Identity (optional)

Identity returned by the route authorizer.

- Validated against the declared identity schema.
- Available to the handler as `request.identity`.
- Not included in the public MCP tool input schema.

#### HTTP incoming fields

`Http.Incoming<T>` also provides:

- **Request ID**
- **Trace ID**
- **Timestamp**
- **HTTP method**
- **HTTP path**
- **Encoded flag**
- **Raw request data**

## Contract schema

Request validation and transformation are powered by the rich schema system provided by the [@ez4/schema](../../../foundation/schema/) package. Schemas define the structure, validation rules, and transformations applied before the request reaches your handler.

Learn more about schemas:

- [Object schema](../../../foundation/schema/docs/object-schema.md)
- [Array schema](../../../foundation/schema/docs/array-schema.md)
- [String schema](../../../foundation/schema/docs/string-schema.md)
- [Decimal schema](../../../foundation/schema/docs/decimal-schema.md)
- [Integer schema](../../../foundation/schema/docs/integer-schema.md)
- [Boolean schema](../../../foundation/schema/docs/boolean-schema.md)
- [Enum schema](../../../foundation/schema/docs/enum-schema.md)

## What's next

- [MCP routes](./mcp-routes.md)
- [MCP responses](./mcp-responses.md)
- [MCP errors](./mcp-errors.md)
- [Gateway authorizers](./gateway-authorizer.md)
- [Gateway handlers](./gateway-handler.md)
- [Gateway listener](./gateway-listener.md)
- [Gateway providers](./gateway-provider.md)
- [Gateway defaults](./gateway-defaults.md)

## License

MIT License
