import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import {
  ExpectedRegexFormatError,
  ExpectedUUIDTypeError,
  ExpectedEmailFormatError,
  ExpectedTimeFormatError,
  ExpectedDateFormatError,
  ExpectedDateTimeFormatError,
  ExpectedBase64TypeError,
  UnexpectedMaxLengthError,
  UnexpectedMinLengthError,
  UnexpectedStringError
} from '@ez4/validator';
import { SchemaType } from '@ez4/schema';

import { assertError } from './common';

describe('string rich type validation errors', () => {
  it('assert :: string errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      definitions: {
        minLength: 1,
        maxLength: 3
      }
    };

    await assertError('', schema, [UnexpectedMinLengthError]);
    await assertError('abcd', schema, [UnexpectedMaxLengthError]);
  });

  it('assert :: string (literal) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      definitions: {
        value: 'abc'
      }
    };

    await assertError('def', schema, [UnexpectedStringError]);
  });

  it('assert :: string (regex) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'regex',
      definitions: {
        pattern: '^[a-b]+$'
      }
    };

    await assertError('123', schema, [ExpectedRegexFormatError]);
  });

  it('assert :: string (uuid) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'uuid'
    };

    await assertError('', schema, [ExpectedUUIDTypeError]);
  });

  it('assert :: string (email) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'email'
    };

    await assertError('', schema, [ExpectedEmailFormatError]);
  });

  it('assert :: string (time) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'time'
    };

    await assertError('abc', schema, [ExpectedTimeFormatError]);
  });

  it('assert :: string (date) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'date'
    };

    await assertError('abc', schema, [ExpectedDateFormatError]);
  });

  it('assert :: string (date-time) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'date-time'
    };

    await assertError('abc', schema, [ExpectedDateTimeFormatError]);
  });

  it('assert :: string (base64) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'base64'
    };

    await assertError('ad2ae==', schema, [ExpectedBase64TypeError]);
  });
});
