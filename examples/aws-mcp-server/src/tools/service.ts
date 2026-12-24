import type { JsonRpcId } from '../protocol';

import { isAnyObject } from '@ez4/utils';

import { reply } from '../protocol';

export const callTool = (id: JsonRpcId, params: unknown) => {
  if (!isAnyObject(params) || typeof params.name !== 'string') {
    return reply(id, {
      code: -32602,
      message: 'Invalid params'
    });
  }

  const args = params.arguments;

  if (params.name === 'add') {
    if (!isAnyObject(args) || typeof args.a !== 'number' || typeof args.b !== 'number') {
      return reply(id, {
        code: -32602,
        message: 'Invalid params for add'
      });
    }

    return toolResult(id, String(args.a + args.b));
  }

  if (params.name === 'echo') {
    if (!isAnyObject(args) || typeof args.message !== 'string') {
      return reply(id, {
        code: -32602,
        message: 'Invalid params for echo'
      });
    }

    return toolResult(id, args.message);
  }

  return reply(id, {
    code: -32602,
    message: `Unknown tool: ${params.name}`
  });
};

const toolResult = (id: JsonRpcId, text: string) =>
  reply(id, undefined, {
    content: [
      {
        type: 'text',
        text
      }
    ]
  });
