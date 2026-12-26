import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('number rich type conversion', () => {
  it('assert :: decimal', () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      format: 'decimal',
      definitions: {
        minValue: 0.99,
        maxValue: 1.99
      }
    };

    assertJsonSchema(schema, {
      type: 'number',
      minimum: 0.99,
      maximum: 1.99
    });
  });

  it('assert :: integer', () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      format: 'integer',
      definitions: {
        minValue: 99,
        maxValue: 199
      }
    };

    assertJsonSchema(schema, {
      type: 'integer',
      minimum: 99,
      maximum: 199
    });
  });
});
