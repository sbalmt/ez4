import { deepEqual, equal, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { HttpNotFoundError } from '@ez4/gateway';
import { Runtime } from '@ez4/runtime';

import { makeHttpAuthorizerInvoker } from '../src/worker/http/authorizer';
import { makeHttpRequestInvoker } from '../src/worker/http/request';
import { CustomError, makeInvocation } from './common/invocation';

describe('worker http invoker', () => {
  it('assert :: propagates the incoming trace ID', async () => {
    const { invocation } = makeInvocation(() => ({ status: 204 }));
    const invoke = makeHttpRequestInvoker({ response: { status: 204 } });

    const traceId = 'incoming-trace-id';

    invocation.request = {
      headers: {
        'x-trace-id': traceId
      }
    };

    await invoke(invocation);

    equal(Runtime.getTraceId(), traceId);
  });

  it('assert :: formats successful http responses inside the invoker', async () => {
    const { invocation, phases } = makeInvocation(() => ({ status: 204 }));
    const invoke = makeHttpRequestInvoker({ response: { status: 204 } });

    deepEqual(await invoke(invocation), { status: 204, headers: {} });
    deepEqual(phases, ['begin', 'ready', 'invoke', 'done', 'end']);
  });

  it('assert :: preserves http error context and the error lifecycle', async () => {
    const error = new HttpNotFoundError('Not found.', { resource: 'item' });
    const { invocation, phases, getReportedError } = makeInvocation(() => {
      throw error;
    });
    const invoke = makeHttpRequestInvoker({ response: { status: 204 } });

    deepEqual(await invoke(invocation), {
      status: 404,
      body: JSON.stringify({ type: 'error', message: 'Not found.', context: { resource: 'item' } }),
      headers: { 'content-type': 'application/json' }
    });

    equal(getReportedError(), error);
    deepEqual(phases, ['begin', 'ready', 'invoke', 'error', 'end']);
  });

  it('assert :: maps custom authorizer errors before leaving the worker', async () => {
    const { invocation } = makeInvocation(() => {
      throw new CustomError('Denied.');
    });

    const invoke = makeHttpAuthorizerInvoker({
      httpErrors: { CustomError: 409 }
    });

    deepEqual(await invoke(invocation), {
      status: 409,
      body: JSON.stringify({ type: 'error', message: 'Denied.' }),
      headers: { 'content-type': 'application/json' }
    });
  });

  it('assert :: leaves successful authorizer identities distinguishable from errors', async () => {
    const { invocation } = makeInvocation(() => ({ identity: { user: 'test' } }));

    const invoke = makeHttpAuthorizerInvoker({});

    deepEqual(await invoke(invocation), {
      identity: { user: 'test' }
    });
  });

  it('assert :: propagates unmapped errors after emitting error and end', async () => {
    const error = new CustomError('Unmapped.');

    const { invocation, phases } = makeInvocation(() => {
      throw error;
    });

    const invoke = makeHttpRequestInvoker({ response: { status: 204 } });

    await rejects(invoke(invocation), error);
    deepEqual(phases, ['begin', 'ready', 'invoke', 'error', 'end']);
  });
});
