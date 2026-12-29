import type { AnySchema } from '@ez4/schema';

import { equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';
import { base64Encode } from '@ez4/utils';
import { validate } from '@ez4/validator';

describe('array rich types validation', () => {
  it('assert :: array', async () => {
    const schema: AnySchema = {
      type: SchemaType.Array,
      definitions: {
        minLength: 1,
        maxLength: 9
      },
      element: {
        type: SchemaType.Number
      }
    };

    equal((await validate([1, 2, 3], schema)).length, 0);
  });

  it('assert :: array (base64-encoded)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Array,
      definitions: {
        encoded: true
      },
      element: {
        type: SchemaType.Number
      }
    };

    const rawInput = [1, 2, 3];
    const b64Input = base64Encode(JSON.stringify(rawInput));

    equal((await validate(rawInput, schema)).length, 0);
    equal((await validate(b64Input, schema)).length, 0);
  });
});
