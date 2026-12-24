import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('object rich type conversion', () => {
  it('assert :: object (extensible)', () => {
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

    assertJsonSchema(schema, {
      type: 'object',
      properties: {
        foo: {
          type: 'string'
        }
      },
      required: ['foo'],
      additionalProperties: true
    });
  });

  it('assert :: object (additional)', () => {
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

    assertJsonSchema(schema, {
      type: 'object',
      properties: {
        foo: {
          type: 'boolean'
        }
      },
      required: ['foo'],
      propertyNames: {
        type: 'string'
      },
      additionalProperties: {
        type: 'number'
      }
    });
  });

  it('assert :: object (base64-encoded)', () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      identity: 1,
      definitions: {
        encoded: true,
        default: {
          foo: 123,
          bar: false
        }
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

    assertJsonSchema(schema, {
      type: 'string',
      contentEncoding: 'base64',
      default: {
        foo: 123,
        bar: false
      }
    });
  });
});
