import type { EmulateServiceContext, ServeOptions } from '@ez4/project/library';
import type { HttpService } from '@ez4/gateway/library';
import type { AnyObject } from '@ez4/utils';

import { deepEqual, equal, rejects } from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';

import { notifyHttpRequest } from '@ez4/server';
import { SchemaType } from '@ez4/schema';

import { registerHttpLocalService } from '../src/provider/http/local';

const handler = (name: string, extra?: AnyObject) => ({
  file: 'test/files/http-handlers.ts',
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

const makeContext = (descriptors: () => AnyObject = () => ({}), references: AnyObject = {}) => {
  return {
    makeDescriptors: () => descriptors(),
    makeReferences: () => references,
    makeService: async () => undefined
  } as unknown as EmulateServiceContext;
};

const parseBody = (response: AnyObject | void) => {
  return JSON.parse(response?.body);
};

describe('worker http gateway handlers', () => {
  const httpService = {
    name: 'TestHttp',
    variables: {},
    services: {},
    defaults: {
      middlewares: [handler('defaultMiddleware')]
    },
    routes: [
      {
        path: 'GET /middleware',
        handler: handler('middlewareResult', {
          response: {
            status: 200,
            body: {
              type: SchemaType.Object,
              properties: {
                order: {
                  type: SchemaType.Array,
                  element: {
                    type: SchemaType.String
                  }
                }
              }
            }
          }
        }),
        middlewares: [handler('routeMiddleware')]
      },
      {
        path: 'POST /items/{id}',
        permissions: ['http:write'],
        handler: handler('request', {
          response: {
            status: 200,
            body: {
              type: SchemaType.Object,
              properties: {
                id: {
                  type: SchemaType.String
                },
                page: {
                  type: SchemaType.Number
                },
                name: {
                  type: SchemaType.String
                },
                user: {
                  type: SchemaType.String
                }
              }
            }
          },
          request: {
            identity: {
              type: SchemaType.Object,
              properties: {
                user: {
                  type: SchemaType.String
                }
              }
            },
            parameters: {
              type: SchemaType.Object,
              properties: {
                id: {
                  type: SchemaType.String
                }
              }
            },
            query: {
              type: SchemaType.Object,
              properties: {
                page: {
                  type: SchemaType.Number
                }
              }
            },
            body: {
              type: SchemaType.Object,
              properties: {
                name: {
                  type: SchemaType.String
                }
              }
            }
          }
        }),
        authorizer: handler('authorizer', {
          request: {
            headers: {
              type: SchemaType.Object,
              properties: {
                authorization: {
                  type: SchemaType.String
                }
              }
            }
          }
        })
      },
      {
        path: 'GET /forbidden',
        permissions: ['http:admin'],
        handler: handler('middlewareResult', {
          response: {
            status: 200,
            body: {
              type: SchemaType.Object,
              properties: {
                order: {
                  type: SchemaType.Array,
                  element: {
                    type: SchemaType.String
                  }
                }
              }
            }
          }
        }),
        authorizer: handler('authorizer', {
          request: {
            headers: {
              type: SchemaType.Object,
              properties: {
                authorization: {
                  type: SchemaType.String
                }
              }
            }
          }
        })
      },
      {
        path: 'GET /not-found',
        handler: handler('notFound', {
          response: {
            status: 204
          }
        })
      },
      {
        path: 'GET /custom-error',
        handler: handler('customError', {
          response: {
            status: 204
          }
        }),
        httpErrors: {
          CustomError: 422
        }
      },
      {
        path: 'GET /authorizer-error',
        handler: handler('request', {
          response: {
            status: 200
          }
        }),
        authorizer: handler('notFound')
      },
      {
        path: 'GET /authorizer-custom-error',
        handler: handler('request', {
          response: {
            status: 200
          }
        }),
        authorizer: handler('customError'),
        httpErrors: {
          CustomError: 409
        }
      },
      {
        path: 'GET /unexpected-error',
        handler: handler('unexpectedError', {
          response: {
            status: 204
          }
        })
      }
    ]
  } as unknown as HttpService;

  const httpEmulator = registerHttpLocalService(httpService, serveOptions, makeContext());

  before(() => httpEmulator.bootstrapHandler!());
  after(() => httpEmulator.shutdownHandler!());

  it('assert :: composes default middleware outside route middleware', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/middleware'
    });

    deepEqual(parseBody(response), {
      order: ['default:before', 'route:before', 'handler', 'route:after', 'default:after']
    });
  });

  it('assert :: http request with authorizer', async () => {
    const traceId = 'request-trace';
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'POST',
      path: '/items/123',
      headers: {
        authorization: 'user-1',
        'x-trace-id': traceId
      },
      query: {
        page: '2'
      },
      body: Buffer.from(
        JSON.stringify({
          name: 'item'
        })
      )
    });

    equal(response?.status, 200);
    equal(response?.headers?.['x-trace-id'], traceId);

    deepEqual(parseBody(response), {
      id: '123',
      page: 2,
      name: 'item',
      user: 'user-1'
    });
  });

  it('assert :: http request validation error', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'POST',
      path: '/items/123',
      headers: {
        authorization: 'user-1'
      },
      query: {
        page: 'abc'
      }
    });

    equal(response?.status, 400);
  });

  it('assert :: denies http routes without required permissions', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/forbidden',
      headers: {
        authorization: 'user-1'
      }
    });

    equal(response?.status, 403);
  });

  it('assert :: http error from handler', async () => {
    const traceId = 'handler-error-trace';
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/not-found',
      headers: {
        'x-trace-id': traceId
      },
      query: {}
    });

    equal(response?.headers?.['x-trace-id'], traceId);
    equal(response?.status, 404);

    deepEqual(parseBody(response), {
      type: 'error',
      message: 'Resource not found.',
      context: {
        resource: 'test'
      }
    });
  });

  it('assert :: custom error mapped from handler', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/custom-error',
      headers: {},
      query: {}
    });

    equal(typeof response?.headers?.['x-trace-id'], 'string');
    equal(response?.status, 422);

    deepEqual(parseBody(response), {
      type: 'error',
      message: 'Custom failure.'
    });
  });

  it('assert :: http errors from authorizers are mapped by route handling', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/authorizer-error',
      headers: {
        'x-trace-id': 'authorizer-error-trace'
      },
      query: {}
    });

    equal(response?.headers?.['x-trace-id'], undefined);
    equal(response?.status, 404);

    deepEqual(parseBody(response), {
      type: 'error',
      message: 'Resource not found.',
      context: {
        resource: 'test'
      }
    });
  });

  it('assert :: custom authorizer errors use route mappings', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/authorizer-custom-error',
      headers: {},
      query: {}
    });

    equal(response?.status, 409);
    deepEqual(parseBody(response), {
      type: 'error',
      message: 'Custom failure.'
    });
  });

  it('assert :: unmapped http handler errors still reject', async () => {
    await rejects(
      Promise.resolve(
        notifyHttpRequest(httpEmulator.identifier, {
          method: 'GET',
          path: '/unexpected-error',
          headers: {},
          query: {}
        })
      ),
      /Unexpected failure/
    );
  });

  it('assert :: host-side missing routes remain http errors', async () => {
    const response = await notifyHttpRequest(httpEmulator.identifier, {
      method: 'GET',
      path: '/missing',
      headers: {},
      query: {}
    });

    equal(response?.status, 404);
  });
});
