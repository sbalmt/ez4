import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('array rich type conversion', () => {
  it('assert :: array (base64-encoded)', () => {
    const schema: AnySchema = {
      type: SchemaType.Array,
      definitions: {
        encoded: true
      },
      element: {
        type: SchemaType.Number
      }
    };

    assertJsonSchema(schema, {
      type: 'string',
      contentEncoding: 'base64'
    });
  });
});
