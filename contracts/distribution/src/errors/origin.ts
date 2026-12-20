import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError, TypeError } from '@ez4/common/library';

export class InvalidOriginsTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid CDN origins type, expected a tuple.', fileName);
  }
}

export class InvalidOriginHeadersTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid CDN origin headers type, expected an object.', fileName);
  }
}

export class InvalidOriginHeaderValueError extends TypeError {
  constructor(
    public headerName: string,
    fileName?: string
  ) {
    super(`Invalid CDN origin header '${headerName}', expected a literal string.`, fileName);
  }
}

export class IncompleteOriginError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete CDN origin', properties, fileName);
  }
}

export class InvalidOriginTypeError extends InvalidTypeError {
  constructor(fileName?: string) {
    super('Invalid CDN origin type', undefined, 'Cdn.Origin', fileName);
  }
}

export class IncorrectOriginTypeError extends IncorrectTypeError {
  constructor(
    public originType: string,
    fileName?: string
  ) {
    super('Incorrect CDN origin type', originType, 'Cdn.Origin', fileName);
  }
}
