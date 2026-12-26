import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('string type conversion', () => {
  it('assert :: string (nullable)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      description: 'Foo',
      nullable: true
    };

    assertJsonSchema(schema, {
      description: 'Foo',
      anyOf: [
        {
          type: 'string'
        },
        {
          type: 'null'
        }
      ]
    });
  });

  it('assert :: string', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      definitions: {
        minLength: 1,
        maxLength: 9,
        pattern: '^[a-z]+$',
        default: 'foo',
        value: 'bar'
      }
    };

    assertJsonSchema(schema, {
      type: 'string',
      minLength: 1,
      maxLength: 9,
      pattern: '^[a-z]+$',
      default: 'foo',
      const: 'bar'
    });
  });
});
