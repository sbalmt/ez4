# EZ4: WebSocket Handler

WebSocket gateways use separate handlers for message, connect, and disconnect lifecycle routes. Handlers receive fully typed request or event objects and run inside isolated cloud resources.

## Message handler

```ts
export function myHandler(request: Ws.Incoming<MyMessage>, { myClient, myVariables }: Service.Context<MyServer>): MyResponse {
  myClient.doSomething();
  myVariables.myVariable;

  return {
    body: {
      message: 'Hello WS Gateway'
    }
  };
}
```

#### Request fields

- **Identity** - Identity returned by the connect authorizer.
- **Body** - Typed JSON or raw string payload.

All fields are validated and transformed according to the declared request type. See [WebSocket requests](./ws-requests.md).

#### Response fields

- **Body** - Optional JSON or raw string payload.

WebSocket responses do not include status codes or headers. Unknown fields are automatically removed. See [WebSocket responses](./ws-responses.md).

## Connection handlers

Used for **connect** and **disconnect** events.

```ts
export function connectionHandler(request: Ws.Incoming<MyEvent>, { myClient, myVariables }: Service.Context<MyServer>) {
  myClient.doSomething();
  myVariables.myVariable;
}
```

#### Event fields

- **Identity** - Identity returned by the connect authorizer.
- **Headers** - Typed HTTP headers captured during connect and copied to disconnect.
- **Query** - Typed query strings captured during connect and copied to disconnect.

All fields are validated and transformed according to the declared event type. See [WebSocket events](./ws-events.md).

## Error handling

WebSocket handler errors follow the connect, message, and disconnect lifecycle. See [WebSocket errors](./ws-errors.md).

## Handler integration

WebSocket handlers can use:

- [Gateway middlewares](./gateway-middleware.md)
- [Gateway listeners](./gateway-listener.md)
- [Gateway authorizers](./gateway-authorizer.md)
- [Gateway providers](./gateway-provider.md)

> Services referenced by middleware or lifecycle listeners must be destructured there so EZ4 can retain the required context.

## What's next

- [WebSocket routes](./ws-routes.md)
- [WebSocket events](./ws-events.md)
- [WebSocket requests](./ws-requests.md)
- [WebSocket responses](./ws-responses.md)
- [WebSocket errors](./ws-errors.md)
- [HTTP handler](./http-handler.md)

## License

MIT License
