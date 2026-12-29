import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('array type conversion', () => {
  it('assert :: array', () => {
    const schema: AnySchema = {
      type: SchemaType.Array,
      element: {
        type: SchemaType.Number
      },
      definitions: {
        minLength: 1,
        maxLength: 9,
        default: [789, 10.1]
      }
    };

    assertJsonSchema(schema, {
      type: 'array',
      minItems: 1,
      maxItems: 9,
      default: [789, 10.1],
      items: {
        type: 'number'
      }
    });
  });
});
