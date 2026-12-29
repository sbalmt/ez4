import type { AnySchema } from '@ez4/schema';

import { equal } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';
import { validate } from '@ez4/validator';

describe('string rich types validation', () => {
  it('assert :: string', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      definitions: {
        minLength: 1,
        maxLength: 9
      }
    };

    equal((await validate('test', schema)).length, 0);
  });

  it('assert :: string (literal)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      definitions: {
        value: 'abc'
      }
    };

    equal((await validate('abc', schema)).length, 0);
  });

  it('assert :: string (regex)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'regex',
      definitions: {
        pattern: '^[a-z]+$'
      }
    };

    equal((await validate('abc', schema)).length, 0);
  });

  it('assert :: string (uuid)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'uuid'
    };

    equal((await validate('e213a9e4-4a5c-4851-8341-f03f5b8ed168', schema)).length, 0);
  });

  it('assert :: string (email)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'email'
    };

    equal((await validate('a.b@c.de', schema)).length, 0);
  });

  it('assert :: string (time)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'time'
    };

    equal((await validate('19:45:00', schema)).length, 0);
  });

  it('assert :: string (date)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'date'
    };

    equal((await validate('1991-04-23', schema)).length, 0);
  });

  it('assert :: string (date-time)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'date-time'
    };

    equal((await validate('1991-04-23T19:45:00-03:00', schema)).length, 0);
  });

  it('assert :: string (base64)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      format: 'base64'
    };

    equal((await validate('2de=', schema)).length, 0);
  });

  it('assert :: string (trim)', async () => {
    const schema: AnySchema = {
      type: SchemaType.String,
      definitions: {
        trim: true,
        minLength: 1,
        maxLength: 3
      }
    };

    equal((await validate('  foo  ', schema)).length, 0);
  });
});
