import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('number type conversion', () => {
  it('assert :: number', () => {
    const schema: AnySchema = {
      type: SchemaType.Number,
      definitions: {
        minValue: 0.99,
        maxValue: 1.99,
        default: 1.23,
        value: 1.56
      }
    };

    assertJsonSchema(schema, {
      type: 'number',
      minimum: 0.99,
      maximum: 1.99,
      default: 1.23,
      const: 1.56
    });
  });
});
