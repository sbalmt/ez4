import type { EmulateServiceContext, ServeOptions, ServiceEmulator } from '@ez4/project/library';
import type { WsService } from '@ez4/gateway/library';
import type { WsProviderClient } from '@ez4/server';
import type { AnyObject } from '@ez4/utils';

import { deepEqual, equal, rejects } from 'node:assert/strict';
import { after, before, describe, it, mock } from 'node:test';
import { once } from 'node:events';

import { notifyWsConnect, notifyWsMessage, startServer } from '@ez4/server';
import { SchemaType } from '@ez4/schema';

import { registerWsLocalService } from '../src/provider/ws/local';

const wsHandler = (name: string, extra?: AnyObject) => ({
  file: 'test/files/ws-handlers.ts',
  position: [1, 1],
  name,
  ...extra
});

const serveOptions: ServeOptions = {
  prefix: 'ez4',
  branchName: 'test',
  projectName: 'local-gateway',
  workspacePath: process.cwd(),
  serviceAddress: 'localhost:3734',
  localOptions: {},
  testOptions: {},
  variables: {}
};

const makeContext = (descriptors: () => AnyObject = () => ({}), references: AnyObject = {}) =>
  ({
    makeDescriptors: () => descriptors(),
    makeReferences: () => references,
    makeService: async () => undefined
  }) as unknown as EmulateServiceContext;

describe('worker ws gateway handlers', () => {
  const wsService = {
    name: 'TestWs',
    variables: {},
    services: {
      ws: {
        reference: 'TestWs'
      }
    },
    schema: {
      type: SchemaType.Object,
      properties: {
        echo: {
          type: SchemaType.String
        }
      }
    },
    connect: {
      handler: wsHandler('connection')
    },
    disconnect: {
      handler: wsHandler('connection')
    },
    message: {
      handler: wsHandler('message', {
        request: {
          body: {
            type: SchemaType.Object,
            properties: {
              text: {
                type: SchemaType.String
              }
            }
          }
        },
        response: {
          body: {
            type: SchemaType.Object,
            properties: {
              text: {
                type: SchemaType.String
              }
            }
          }
        }
      })
    }
  } as unknown as WsService;

  let wsEmulator: ServiceEmulator;

  const context = makeContext(
    () => ({
      TestWs: wsEmulator.exportDescriptor!()
    }),
    {
      ws: 'TestWs'
    }
  );

  wsEmulator = registerWsLocalService(wsService, serveOptions, context);

  const client: WsProviderClient = {
    id: 'connection-1',
    live: true,
    write: mock.fn(),
    close: mock.fn(() => Promise.resolve())
  };

  before(() => wsEmulator.bootstrapHandler!());
  after(() => wsEmulator.shutdownHandler!());

  it('assert :: ws message with client', async () => {
    const server = await startServer({
      name: 'test-gateway',
      host: '127.0.0.1',
      port: 3735
    });

    try {
      const socket = new WebSocket(`ws://127.0.0.1:3735/${wsEmulator.identifier}`);

      const messages: string[] = [];

      const received = new Promise<void>((resolve) => {
        socket.addEventListener('message', (event) => {
          messages.push(String(event.data));

          if (messages.length === 2) {
            resolve();
          }
        });
      });

      await once(socket, 'open');

      socket.send(
        JSON.stringify({
          text: 'hello'
        })
      );

      await received;

      // The handler pushes an echo through the ws client, then its response is written back.
      deepEqual(messages, [
        JSON.stringify({
          echo: 'hello'
        }),
        JSON.stringify({
          text: 'hello'
        })
      ]);

      const closed = once(socket, 'close');

      socket.close();

      await closed;
    } finally {
      await server.close();
    }
  });

  it('assert :: ws errors preserve their context when mapped by route handling', async () => {
    const emulator = registerWsLocalService(
      {
        ...wsService,
        name: 'ErrorWs',
        services: {},
        message: {
          handler: wsHandler('notFound')
        }
      } as unknown as WsService,
      serveOptions,
      makeContext()
    );

    await emulator.bootstrapHandler!();

    try {
      const response = await notifyWsMessage(emulator.identifier, {
        client,
        body: Buffer.from('{}')
      });

      deepEqual(JSON.parse(String(response)), {
        type: 'error',
        message: 'Resource not found.',
        context: {
          resource: 'test'
        }
      });
    } finally {
      await emulator.shutdownHandler!();
    }
  });

  it('assert :: ws validation errors are mapped by route handling', async () => {
    await notifyWsConnect(wsEmulator.identifier, {
      id: client.id,
      headers: {}
    });

    const response = await notifyWsMessage(wsEmulator.identifier, {
      client,
      body: Buffer.from(
        JSON.stringify({
          text: 42
        })
      )
    });

    equal(JSON.parse(String(response)).type, 'error');
  });

  it('assert :: oversized ws messages close the connection without invoking the handler', async () => {
    const close = mock.fn(() => Promise.resolve());

    const response = await notifyWsMessage(wsEmulator.identifier, {
      client: {
        ...client,
        close
      },
      body: Buffer.alloc(128 * 1024 + 1, 0x61)
    });

    equal(response, undefined);
    equal(close.mock.callCount(), 1);
  });

  it('assert :: unmapped ws handler errors still reject', async () => {
    const emulator = registerWsLocalService(
      {
        ...wsService,
        name: 'UnexpectedWs',
        services: {},
        message: {
          handler: wsHandler('unexpectedError')
        }
      } as unknown as WsService,
      serveOptions,
      makeContext()
    );

    await emulator.bootstrapHandler!();

    try {
      await rejects(
        notifyWsMessage(emulator.identifier, {
          client,
          body: Buffer.from('{}')
        }),
        /Unexpected failure/
      );
    } finally {
      await emulator.shutdownHandler!();
    }
  });
});
