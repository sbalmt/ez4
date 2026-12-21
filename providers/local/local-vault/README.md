# EZ4: Local Vault

A local vault emulator using the secret values resolved from the vault declaration.

## Getting started

#### Install

```sh
npm install @ez4/local-vault -D
```

Values are kept in memory and are fixed for the lifetime of the emulator. Both secure and raw secrets are held as plaintext in memory; no encryption or remote vault is used. Reads always return the local value, so cache TTLs have no observable effect.

## License

MIT License
