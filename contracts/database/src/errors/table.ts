import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError, TypeError } from '@ez4/common/library';

export class IncompleteTableError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete database table', properties, fileName);
  }
}

export class InvalidTablesTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid database tables type, expected a tuple.', fileName);
  }
}

export class InvalidTableTypeError extends InvalidTypeError {
  constructor(fileName?: string) {
    super('Invalid database table type', undefined, 'Database.Table', fileName);
  }
}

export class IncorrectTableTypeError extends IncorrectTypeError {
  constructor(
    public tableType: string,
    fileName?: string
  ) {
    super('Incorrect database table type', tableType, 'Database.Table', fileName);
  }
}
