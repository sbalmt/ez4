import type { AnySchema } from '@ez4/schema';
import type { ValidationContext } from '@ez4/validator';

import { equal, ok } from 'node:assert/strict';

import {
  validate,
  UnexpectedEnumValueError,
  UnexpectedPropertiesError,
  ExpectedDateTimeFormatError,
  ExpectedDateFormatError,
  ExpectedEmailFormatError,
  ExpectedIntegerTypeError,
  ExpectedNumberTypeError,
  ExpectedStringTypeError,
  ExpectedBooleanTypeError,
  ExpectedRegexFormatError,
  ExpectedTimeFormatError,
  ExpectedUUIDTypeError,
  UnexpectedMaxLengthError,
  UnexpectedMaxRangeError,
  UnexpectedMinLengthError,
  UnexpectedMinRangeError,
  UnexpectedNumberError,
  UnexpectedStringError,
  UnexpectedBooleanError
} from '@ez4/validator';

type ErrorTypes =
  | typeof UnexpectedEnumValueError
  | typeof UnexpectedPropertiesError
  | typeof ExpectedDateTimeFormatError
  | typeof ExpectedDateFormatError
  | typeof ExpectedEmailFormatError
  | typeof ExpectedIntegerTypeError
  | typeof ExpectedNumberTypeError
  | typeof ExpectedStringTypeError
  | typeof ExpectedBooleanTypeError
  | typeof ExpectedRegexFormatError
  | typeof ExpectedTimeFormatError
  | typeof ExpectedUUIDTypeError
  | typeof UnexpectedMaxLengthError
  | typeof UnexpectedMaxRangeError
  | typeof UnexpectedMinLengthError
  | typeof UnexpectedMinRangeError
  | typeof UnexpectedBooleanError
  | typeof UnexpectedNumberError
  | typeof UnexpectedStringError;

export const assertError = async (value: unknown, schema: AnySchema, errors: ErrorTypes[], context?: ValidationContext) => {
  const resultErrors = await validate(value, schema, context);

  equal(resultErrors.length, errors.length);

  for (let index = 0; index < errors.length; index++) {
    ok(resultErrors[index] instanceof errors[index]);
  }
};
