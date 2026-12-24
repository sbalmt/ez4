import type { AnySchema } from '@ez4/schema';

import { equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';
import { validate } from '@ez4/validator';

describe('number rich types validation', () => {
  it('assert :: decimal', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      format: 'decimal',
      definitions: {
        minValue: 0.99,
        maxValue: 1.99
      }
    };

    equal((await validate(1.55, schema)).length, 0);
  });

  it('assert :: integer', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      format: 'integer',
      definitions: {
        minValue: 99,
        maxValue: 199
      }
    };

    equal((await validate(155, schema)).length, 0);
  });

  it('assert :: decimal (literal)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      definitions: {
        value: 123.456
      }
    };

    equal((await validate(123.456, schema)).length, 0);
  });

  it('assert :: integer (literal)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      definitions: {
        value: 123
      }
    };

    equal((await validate(123, schema)).length, 0);
  });
});
