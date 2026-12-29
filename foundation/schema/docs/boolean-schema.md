# EZ4: Boolean Schema

The Schema package provides [reflection‑driven](../../reflection/) support for boolean types. It allows contracts to define boolean shapes using plain TypeScript while enforcing them at runtime across Gateway, Queue, Topic, Database, and other EZ4 components.

This guide covers all boolean‑related schema patterns supported by EZ4.

## Primitive boolean

#### Schema definition

```ts
type AwesomeType = {
  // Accept any boolean
  foo: boolean;

  // Accept only `true`
  bar: true;

  // Accept only `false`
  baz: false;
};
```

#### Expected input

```json
{
  "foo": true,
  "bar": true,
  "baz": false
}
```

> Note that `bar` must always be `true` and `baz` must always be `false` due to the literal values in the schema definition.

## Default boolean

#### Schema definition

```ts
import type { Boolean } from '@ez4/schema';

type AwesomeType = {
  // When `undefined` uses `true` by default
  foo?: Boolean.Default<true>;

  // Accept any string
  bar: string;
};
```

#### Valid input

```json
{
  "bar": "any text..."
}
```

> Even though `foo` is missing, the default value is applied automatically.

## License

MIT License
