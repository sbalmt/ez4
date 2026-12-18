import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError, TypeError } from '@ez4/common/library';

export class IncompleteDeadLetterError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete dead-letter configuration', properties, fileName);
  }
}

export class InvalidDeadLetterTypeError extends InvalidTypeError {
  constructor(fileName?: string) {
    super('Invalid dead-letter type', undefined, 'Queue.DeadLetter', fileName);
  }
}

export class IncorrectDeadLetterTypeError extends IncorrectTypeError {
  constructor(modelType: string, fileName?: string) {
    super('Incorrect dead-letter type', modelType, 'Queue.DeadLetter', fileName);
  }
}

export class InvalidDeadLetterReferenceError extends TypeError {
  constructor(fileName?: string) {
    super(`A queue cannot be its own dead-letter queue.`, fileName);
  }
}

export class InvalidDeadLetterServiceError extends TypeError {
  constructor(serviceName: string, fileName?: string) {
    super(`Service '${serviceName}' specified as dead-letter is not a queue service.`, fileName);
  }
}

export class IncorrectDeadLetterModeError extends TypeError {
  constructor(sourceName: string, fileName?: string) {
    super(`Dead-letter queue must use the same FIFO mode as '${sourceName}'.`, fileName);
  }
}
