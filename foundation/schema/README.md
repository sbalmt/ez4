# EZ4: Schema

The Schema package provides a lightweight, [reflection‑driven](../reflection/) system for defining strongly typed schemas in TypeScript. These schemas can be used for input validation, contract definitions, runtime checks, and automatic type‑safe payload handling across the EZ4 ecosystem.

EZ4 uses your TypeScript types as the source of truth, and the Schema package turns them into runtime‑safe structures without decorators, code generation, or duplicated definitions.

## Getting started

#### Install

```sh
npm install @ez4/schema -D
```

Follow the guides for working with different schema patterns:

- [Object schema](./docs/object-schema.md)
- [Array schema](./docs/array-schema.md)
- [String schema](./docs/string-schema.md)
- [Decimal schema](./docs/decimal-schema.md)
- [Integer schema](./docs/integer-schema.md)
- [Boolean schema](./docs/boolean-schema.md)
- [Enum schema](./docs/enum-schema.md)

## Optional, nullable, and union values

Use `?` or `| undefined` to make a property optional, and `| null` when `null` is accepted explicitly. Union types accept any of their declared members. Runtime providers may apply additional nullish handling to their storage or transport representation.

Default helpers apply when a value is `undefined` or missing. They do not replace an explicit `null` unless the surrounding schema accepts `null` separately.

## Complementary packages

These packages build on top of EZ4 Schema to transform and validate data at runtime:

- [Transform](../transform/)
- [Validator](../validator/)

## License

MIT License
