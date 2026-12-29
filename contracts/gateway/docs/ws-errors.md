# EZ4: WebSocket Errors

WebSocket errors are handled according to the lifecycle route where the exception occurs.

## Connect errors

Errors thrown by the connect handler prevent the connection from being established.

- Any exception rejects the connection as an internal server error.
- The original exception is logged and sent through lifecycle listeners.

## Message errors

Errors thrown by the message handler are formatted and sent back through the WebSocket connection.

- `HttpError` preserves its configured error status and context.
- Other exceptions become internal server errors.
- The connection remains open unless the provider closes it for another reason.

## Disconnect errors

Errors thrown by the disconnect handler are logged only.

- The connection is already closed.
- No error response can be sent to the client.

## What's next

- [WebSocket handler](./ws-handler.md)
- [WebSocket routes](./ws-routes.md)
- [WebSocket responses](./ws-responses.md)
- [Gateway listeners](./gateway-listener.md)

## License

MIT License
