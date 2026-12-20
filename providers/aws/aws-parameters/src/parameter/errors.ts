export class InvalidParameterTypeError extends Error {
  constructor(type: string) {
    super(`Invalid Parameter Store secret type '${type}'.`);
  }
}

export class ParameterNotFoundError extends Error {
  constructor(name: string) {
    super(`Parameter service '${name}' wasn't found.`);
  }
}

export class SecretNotDeclaredError extends Error {
  constructor(secret: string) {
    super(`Vault secret '${secret}' was not declared.`);
  }
}

export class ParameterValueMissingError extends Error {
  constructor(name: string) {
    super(`Parameter '${name}' has no value.`);
  }
}
