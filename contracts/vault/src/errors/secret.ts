import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError, TypeError } from '@ez4/common/library';

export class IncompleteSecretError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete secret', properties, fileName);
  }
}

export class InvalidSecretsTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid secrets type, expected an object or model declaration.', fileName);
  }
}

export class InvalidSecretTypeError extends InvalidTypeError {
  constructor(fileName?: string) {
    super('Invalid secret type', undefined, 'Vault.Secret', fileName);
  }
}

export class IncorrectSecretTypeError extends IncorrectTypeError {
  constructor(
    public secretType: string,
    fileName?: string
  ) {
    super('Incorrect secret type', secretType, 'Vault.Secret', fileName);
  }
}
