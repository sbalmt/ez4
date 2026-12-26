import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('boolean type conversion', () => {
  it('assert :: boolean', () => {
    const schema: AnySchema = {
      type: SchemaType.Boolean,
      description: 'Feature flag',
      definitions: {
        default: true,
        value: false
      }
    };

    assertJsonSchema(schema, {
      type: 'boolean',
      description: 'Feature flag',
      default: true,
      const: false
    });
  });
});
