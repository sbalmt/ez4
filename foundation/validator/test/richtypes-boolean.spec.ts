import type { AnySchema } from '@ez4/schema';

import { equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';
import { validate } from '@ez4/validator';

describe('boolean rich types validation', () => {
  it('assert :: boolean (literal)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Boolean,
      definitions: {
        value: false
      }
    };

    equal((await validate(false, schema)).length, 0);
  });
});
