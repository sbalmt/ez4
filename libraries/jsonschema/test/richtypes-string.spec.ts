import type { AnySchema } from '@ez4/schema';

import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { assertJsonSchema } from './common';

describe('string rich type conversion', () => {
  it('assert :: string (regex)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'regex',
      definitions: {
        pattern: '^[a-z]+$'
      }
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'regex',
      pattern: '^[a-z]+$'
    });
  });

  it('assert :: string (uuid)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'uuid'
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'uuid'
    });
  });

  it('assert :: string (email)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'email'
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'email'
    });
  });

  it('assert :: string (time)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'time'
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'time'
    });
  });

  it('assert :: string (date)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'date'
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'date'
    });
  });

  it('assert :: string (date-time)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'date-time'
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'date-time'
    });
  });

  it('assert :: string (base64)', () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'base64'
    };

    assertJsonSchema(schema, {
      type: 'string',
      format: 'base64'
    });
  });
});
