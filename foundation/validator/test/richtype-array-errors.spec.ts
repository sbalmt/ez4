import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { UnexpectedMaxItemsError, UnexpectedMinItemsError } from '@ez4/validator';
import { SchemaType } from '@ez4/schema';

import { assertError } from './common';

describe('array rich type validation errors', () => {
  it('assert :: array errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.Array,
      definitions: {
        minLength: 1,
        maxLength: 2
      },
      element: {
        type: SchemaType.Number
      }
    };

    await assertError([], schema, [UnexpectedMinItemsError]);
    await assertError([1, 2, 3], schema, [UnexpectedMaxItemsError]);
  });
});
