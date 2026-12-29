import type { AnySchema } from '@ez4/schema';

import { throws } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { SchemaType } from '@ez4/schema';

import { getJsonSchema, ReferenceNotFoundError } from '../src/main';
import { assertJsonSchema } from './common';

describe('reference type conversion', () => {
  it('assert :: reference', () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      identity: 1,
      properties: {
        value: {
          type: SchemaType.String
        },
        next: {
          type: SchemaType.Reference,
          identity: 1,
          optional: true
        }
      }
    };

    assertJsonSchema(schema, {
      type: 'object',
      additionalProperties: false,
      required: ['value'],
      properties: {
        value: {
          type: 'string'
        },
        next: {
          $ref: '#/$defs/1'
        }
      },
      $defs: {
        1: {
          type: 'object',
          additionalProperties: false,
          required: ['value'],
          properties: {
            value: {
              type: 'string'
            },
            next: {
              $ref: '#/$defs/1'
            }
          }
        }
      }
    });
  });

  it('assert :: reference (not found)', () => {
    const schema: AnySchema = {
      type: SchemaType.Object,
      properties: {
        value: {
          type: SchemaType.Reference,
          identity: 1
        }
      }
    };

    throws(() => getJsonSchema(schema), ReferenceNotFoundError);
  });
});
