import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('union type conversion', () => {
  it('assert :: union', () => {
    const schema: AnySchema = {
      type: SchemaType.Union,
      elements: [
        {
          type: SchemaType.String
        },
        {
          type: SchemaType.Number
        }
      ]
    };

    assertJsonSchema(schema, {
      anyOf: [
        {
          type: 'string'
        },
        {
          type: 'number'
        }
      ]
    });
  });
});
