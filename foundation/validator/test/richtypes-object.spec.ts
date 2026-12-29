import type { AnySchema } from '@ez4/schema';

import { equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';
import { base64Encode } from '@ez4/utils';
import { validate } from '@ez4/validator';

describe('object rich types validation', () => {
  it('assert :: object (extensible)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      identity: 1,
      definitions: {
        extensible: true
      },
      properties: {
        foo: {
          type: SchemaType.String
        }
      }
    };

    equal((await validate({ foo: 'abc', bar: 123 }, schema)).length, 0);
  });

  it('assert :: object (additional)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      identity: 1,
      properties: {
        foo: {
          type: SchemaType.Boolean
        }
      },
      additional: {
        property: {
          type: SchemaType.String
        },
        value: {
          type: SchemaType.Number
        }
      }
    };

    equal((await validate({ foo: true, bar: 123, baz: 456 }, schema)).length, 0);
  });

  it('assert :: object (base64-encoded)', async () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      identity: 1,
      definitions: {
        encoded: true
      },
      properties: {
        foo: {
          type: SchemaType.Number
        },
        bar: {
          type: SchemaType.Boolean
        }
      }
    };

    const rawInput = { foo: 123, bar: false };
    const b64Input = base64Encode(JSON.stringify(rawInput));

    equal((await validate(rawInput, schema)).length, 0);
    equal((await validate(b64Input, schema)).length, 0);
  });
});
