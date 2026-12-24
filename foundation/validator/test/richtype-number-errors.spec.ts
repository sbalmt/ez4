import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { ExpectedIntegerTypeError, UnexpectedMaxRangeError, UnexpectedMinRangeError, UnexpectedNumberError } from '@ez4/validator';
import { SchemaType } from '@ez4/schema';

import { assertError } from './common';

describe('number rich type validation errors', () => {
  it('assert :: decimal errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      format: 'decimal',
      definitions: {
        minValue: 0.99,
        maxValue: 1.99
      }
    };

    await assertError(0.98, schema, [UnexpectedMinRangeError]);
    await assertError(2.0, schema, [UnexpectedMaxRangeError]);
  });

  it('assert :: integer errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      format: 'integer',
      definitions: {
        minValue: 99,
        maxValue: 199
      }
    };

    await assertError(98, schema, [UnexpectedMinRangeError]);
    await assertError(200, schema, [UnexpectedMaxRangeError]);
    await assertError(5.1, schema, [ExpectedIntegerTypeError]);
  });

  it('assert :: decimal (literal) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      definitions: {
        value: 123.456
      }
    };

    await assertError(456.789, schema, [UnexpectedNumberError]);
  });

  it('assert :: integer (literal) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      definitions: {
        value: 123
      }
    };

    await assertError(456, schema, [UnexpectedNumberError]);
  });
});
