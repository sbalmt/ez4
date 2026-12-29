# EZ4: HTTP Errors

HTTP gateway errors are automatically mapped to response status codes. Handlers may throw a typed `HttpError`, use an exception configured in `httpErrors`, or allow an unexpected error to become an internal server error.

## HttpError

`HttpError` includes its own status code and message.

```ts
throw new HttpNotFoundError('User not found.', {
  userId
});
```

The configured HTTP response contains the error message and optional context.

## Error mapping

Route and service defaults may map exception types to HTTP status codes.

```ts
httpErrors: {
  400: [InvalidInputError];
  404: [UserNotFoundError];
}
```

- Route mappings override matching service defaults.
- Mapped exceptions use the configured status code.
- Unmapped exceptions become internal server errors.

> See [HTTP routes](./http-routes.md) and [gateway defaults](./gateway-defaults.md) for error mapping configuration.

## Unexpected errors

Unexpected handler exceptions are captured automatically:

- The client receives the configured internal error response.
- The exception is logged and sent through lifecycle listeners.
- Sensitive internal messages are not exposed unless explicitly represented by a mapped error.

## What's next

- [HTTP handler](./http-handler.md)
- [HTTP responses](./http-responses.md)
- [HTTP routes](./http-routes.md)
- [Gateway listeners](./gateway-listener.md)

## License

MIT License
