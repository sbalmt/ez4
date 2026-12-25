import type { ObjectSchema } from '@ez4/schema';

import { describe, it } from 'node:test';
import { deepEqual, rejects } from 'node:assert';

import { McpInvalidParamsError } from '@ez4/gateway';
import { resolveMcpToolArguments, resolveMcpToolResponse } from '@ez4/gateway/utils';
import { NamingStyle, SchemaType } from '@ez4/schema';

describe('mcp tool utils', () => {
  it('assert :: get tool arguments', async () => {
    const argumentsSchema: ObjectSchema = {
      type: SchemaType.Object,
      properties: {
        fooKey: {
          type: SchemaType.String
        },
        bar_Key: {
          type: SchemaType.Object,
          properties: {
            bazKey: {
              type: SchemaType.Boolean
            }
          }
        }
      }
    };

    const argumentsInput = {
      foo_key: 'foo',
      bar_key: {
        baz_key: true
      }
    };

    const argumentsOutput = await resolveMcpToolArguments(argumentsInput, argumentsSchema, {
      namingStyle: NamingStyle.SnakeCase
    });

    deepEqual(argumentsOutput, {
      fooKey: 'foo',
      bar_Key: {
        bazKey: true
      }
    });
  });

  it('assert :: get tool arguments (wrong parameter format)', async () => {
    const argumentsSchema: ObjectSchema = {
      type: SchemaType.Object,
      properties: {
        fooKey: {
          type: SchemaType.String
        },
        barKey: {
          type: SchemaType.Object,
          properties: {
            bazKey: {
              type: SchemaType.Boolean
            }
          }
        }
      }
    };

    const argumentsInput = {
      fooKey: 'foo',
      barKey: {
        bazKey: 123
      }
    };

    await rejects(() => resolveMcpToolArguments(argumentsInput, argumentsSchema), McpInvalidParamsError);
  });

  it('assert :: get tool response', () => {
    const outputSchema: ObjectSchema = {
      type: SchemaType.Object,
      properties: {
        FooKey: {
          type: SchemaType.String
        },
        barKey: {
          type: SchemaType.Object,
          properties: {
            'baz-key': {
              type: SchemaType.Boolean
            }
          }
        }
      }
    };

    const outputInput = {
      FooKey: 'foo',
      barKey: {
        'baz-key': true
      },

      // Ignored properties
      Baz: 'ignored',
      Qux: undefined
    };

    const response = resolveMcpToolResponse(
      {
        schema: outputSchema
      },
      {
        content: [{ text: 'done' }],
        output: outputInput
      },
      {
        namingStyle: NamingStyle.SnakeCase
      }
    );

    deepEqual(response, {
      content: [
        {
          type: 'text',
          text: 'done'
        }
      ],
      structuredContent: {
        foo_key: 'foo',
        bar_key: {
          baz_key: true
        }
      }
    });
  });

  it('assert :: get tool response without output', () => {
    const response = resolveMcpToolResponse(
      {},
      {
        content: [{ text: 'done' }]
      }
    );

    deepEqual(response, {
      content: [
        {
          type: 'text',
          text: 'done'
        }
      ]
    });
  });

  it('assert :: get tool response without schema', () => {
    const response = resolveMcpToolResponse(
      {},
      {
        output: {
          fooKey: 'foo'
        }
      }
    );

    deepEqual(response, {
      content: []
    });
  });
});
