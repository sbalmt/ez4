export const tools = [
  {
    name: 'add',
    description: 'Add two numbers.',
    inputSchema: {
      type: 'object',
      properties: {
        a: {
          type: 'number',
          description: 'First number.'
        },
        b: {
          type: 'number',
          description: 'Second number.'
        }
      },
      required: ['a', 'b'],
      additionalProperties: false
    }
  },
  {
    name: 'echo',
    description: 'Echo a message back to the client.',
    inputSchema: {
      type: 'object',
      properties: {
        message: {
          type: 'string',
          description: 'Message to echo.'
        }
      },
      required: ['message'],
      additionalProperties: false
    }
  }
] as const;
