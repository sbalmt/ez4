import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('tuple type conversion', () => {
  it('assert :: tuple', () => {
    const schema: AnySchema = {
      type: SchemaType.Tuple,
      elements: [
        {
          type: SchemaType.Number
        },
        {
          type: SchemaType.String
        }
      ],
      definitions: {
        default: [0, '']
      }
    };

    assertJsonSchema(schema, {
      type: 'array',
      minItems: 2,
      maxItems: 2,
      items: false,
      default: [0, ''],
      prefixItems: [
        {
          type: 'number'
        },
        {
          type: 'string'
        }
      ]
    });
  });
});
