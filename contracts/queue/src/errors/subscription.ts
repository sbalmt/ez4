import { IncompleteTypeError, IncorrectTypeError, InvalidTypeError, TypeError } from '@ez4/common/library';

export class InvalidSubscriptionsTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid queue subscriptions type, expected a tuple.', fileName);
  }
}

export class IncompleteSubscriptionError extends IncompleteTypeError {
  constructor(properties: string[], fileName?: string) {
    super('Incomplete queue subscription', properties, fileName);
  }
}

export class InvalidSubscriptionTypeError extends InvalidTypeError {
  constructor(fileName?: string) {
    super('Invalid subscription type', undefined, 'Queue.Subscription', fileName);
  }
}

export class IncorrectSubscriptionTypeError extends IncorrectTypeError {
  constructor(
    public subscriptionType: string,
    fileName?: string
  ) {
    super('Incorrect subscription type', subscriptionType, 'Queue.Subscription', fileName);
  }
}
