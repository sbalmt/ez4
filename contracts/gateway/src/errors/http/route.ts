import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError, TypeError } from '@ez4/common/library';

export class IncompleteRouteError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete route', properties, fileName);
  }
}

export class InvalidRoutesTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid routes type, expected a tuple.', fileName);
  }
}

export class InvalidRouteTypeError extends InvalidTypeError {
  constructor(fileName?: string) {
    super('Invalid route', undefined, 'Http.Route', fileName);
  }
}

export class IncorrectRouteTypeError extends IncorrectTypeError {
  constructor(
    public routeType: string,
    fileName?: string
  ) {
    super('Incorrect route', routeType, 'Http.Route', fileName);
  }
}

export class InvalidHttpErrorsTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid HTTP errors type, expected an object.', fileName);
  }
}

export class InvalidRouteErrorsTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid route errors type, expected a tuple.', fileName);
  }
}

export class InvalidRouteErrorTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid route error type.', fileName);
  }
}
