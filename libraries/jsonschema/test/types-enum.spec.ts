import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('enum type conversion', () => {
  it('assert :: enum', () => {
    const schema: AnySchema = {
      type: SchemaType.Enum,
      description: 'Status',
      options: [
        {
          value: 'active',
          description: 'Active status'
        },
        {
          value: 'inactive'
        }
      ],
      definitions: {
        default: 'active'
      }
    };

    assertJsonSchema(schema, {
      description: 'Status',
      enum: ['active', 'inactive'],
      default: 'active'
    });
  });
});
