import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError } from '@ez4/common/library';

export class IncompleteTargetError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete target', properties, fileName);
  }
}

export class InvalidConnectionTypeError extends InvalidTypeError {
  constructor(baseType: string, fileName?: string) {
    super('Invalid connection', undefined, baseType, fileName);
  }
}

export class IncorrectConnectionTypeError extends IncorrectTypeError {
  constructor(
    public connectionType: string,
    baseType: string,
    fileName?: string
  ) {
    super('Incorrect connection', connectionType, baseType, fileName);
  }
}

export class InvalidMessageTypeError extends InvalidTypeError {
  constructor(baseType: string, fileName?: string) {
    super('Invalid message', undefined, baseType, fileName);
  }
}

export class IncorrectMessageTypeError extends IncorrectTypeError {
  constructor(
    public messageType: string,
    baseType: string,
    fileName?: string
  ) {
    super('Incorrect message', messageType, baseType, fileName);
  }
}
