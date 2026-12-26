import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { NamingStyle, SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('naming conversion', () => {
  const schema: AnySchema = {
    type: SchemaType.Object,
    properties: {
      fooFoo: {
        type: SchemaType.String
      },
      FooBar: {
        type: SchemaType.Number
      },
      foo_baz: {
        type: SchemaType.String
      },
      'foo-qux': {
        type: SchemaType.Number
      },
      bar: {
        type: SchemaType.Boolean,
        alias: 'BAR'
      }
    }
  };

  it('assert :: camel case', () => {
    assertJsonSchema(
      schema,
      {
        type: 'object',
        additionalProperties: false,
        required: ['fooFoo', 'fooBar', 'fooBaz', 'fooQux', 'BAR'],
        properties: {
          fooFoo: {
            type: 'string'
          },
          fooBar: {
            type: 'number'
          },
          fooBaz: {
            type: 'string'
          },
          fooQux: {
            type: 'number'
          },
          BAR: {
            type: 'boolean'
          }
        }
      },
      {
        namingStyle: NamingStyle.CamelCase
      }
    );
  });

  it('assert :: snake case', () => {
    assertJsonSchema(
      schema,
      {
        type: 'object',
        additionalProperties: false,
        required: ['foo_foo', 'foo_bar', 'foo_baz', 'foo_qux', 'BAR'],
        properties: {
          foo_foo: {
            type: 'string'
          },
          foo_bar: {
            type: 'number'
          },
          foo_baz: {
            type: 'string'
          },
          foo_qux: {
            type: 'number'
          },
          BAR: {
            type: 'boolean'
          }
        }
      },
      {
        namingStyle: NamingStyle.SnakeCase
      }
    );
  });
});
