import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { UnexpectedBooleanError } from '@ez4/validator';
import { SchemaType } from '@ez4/schema';

import { assertError } from './common';

describe('boolean rich type validation errors', () => {
  it('assert :: boolean (literal) errors', async () => {
    const schema: AnySchema = {
      type: SchemaType.Boolean,
      definitions: {
        value: true
      }
    };

    await assertError(false, schema, [UnexpectedBooleanError]);
  });
});
