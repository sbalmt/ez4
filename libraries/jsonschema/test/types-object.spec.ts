import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('object type conversion', () => {
  it('assert :: object', () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      properties: {
        foo: {
          type: SchemaType.String
        },
        bar: {
          type: SchemaType.Number,
          optional: true
        },
        baz: {
          type: SchemaType.Boolean,
          nullable: true
        }
      }
    };

    assertJsonSchema(schema, {
      type: 'object',
      additionalProperties: false,
      required: ['foo'],
      properties: {
        foo: {
          type: 'string'
        },
        bar: {
          type: 'number'
        },
        baz: {
          anyOf: [
            {
              type: 'boolean'
            },
            {
              type: 'null'
            }
          ]
        }
      }
    });
  });

  it('assert :: object aliases', () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      properties: {
        foo: {
          type: SchemaType.String,
          alias: 'FOO'
        }
      }
    };

    assertJsonSchema(schema, {
      type: 'object',
      additionalProperties: false,
      required: ['FOO'],
      properties: {
        FOO: {
          type: 'string'
        }
      }
    });
  });

  it('assert :: dynamic object', () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      properties: {},
      additional: {
        property: {
          type: SchemaType.String,
          definitions: {
            minLength: 1
          }
        },
        value: {
          type: SchemaType.Boolean
        }
      }
    };

    assertJsonSchema(schema, {
      type: 'object',
      properties: {},
      propertyNames: {
        type: 'string',
        minLength: 1
      },
      additionalProperties: {
        type: 'boolean'
      }
    });
  });
});
