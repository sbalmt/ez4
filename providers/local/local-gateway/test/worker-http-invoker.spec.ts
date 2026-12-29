import { deepEqual, equal, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';

import { HttpNotFoundError } from '@ez4/gateway';
import { Runtime } from '@ez4/runtime';

import { makeHttpAuthorizerInvoker } from '../src/worker/http/authorizer';
import { makeHttpRequestInvoker } from '../src/worker/http/request';
import { CustomError, makeInvocation } from './common/invocation';

describe('worker http invoker', () => {
  it('assert :: propagates the incoming trace ID', async () => {
    const { invocation } = makeInvocation(() => ({
      status: 204
    }));

    const invoke = makeHttpRequestInvoker({
      response: {
        status: 204
      }
    });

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
    const { invocation, phases } = makeInvocation(() => ({
      status: 204
    }));

    const invoke = makeHttpRequestInvoker({
      response: {
        status: 204
      }
    });

    const result = await invoke(invocation);

    deepEqual(result, {
      status: 204,
      headers: {
        'x-trace-id': Runtime.getTraceId()
      }
    });

    deepEqual(phases, ['begin', 'ready', 'invoke', 'done', 'end']);
  });

  it('assert :: propagates http errors after the error lifecycle', async () => {
    const error = new HttpNotFoundError('Not found.', {
      resource: 'item'
    });

    const { invocation, phases, getReportedError } = makeInvocation(() => {
      throw error;
    });

    const invoke = makeHttpRequestInvoker({
      response: {
        status: 204
      }
    });

    await rejects(invoke(invocation), (received: unknown) => received === error);

    equal(getReportedError(), error);

    deepEqual(phases, ['begin', 'ready', 'invoke', 'error', 'end']);
  });

  it('assert :: propagates custom authorizer errors after the error lifecycle', async () => {
    const error = new CustomError('Denied.');

    const { invocation, phases, getReportedError } = makeInvocation(() => {
      throw error;
    });

    const invoke = makeHttpAuthorizerInvoker({});

    await rejects(invoke(invocation), (received: unknown) => received === error);

    equal(getReportedError(), error);

    deepEqual(phases, ['begin', 'ready', 'invoke', 'error', 'end']);
  });

  it('assert :: leaves successful authorizer identities distinguishable from errors', async () => {
    const { invocation } = makeInvocation(() => ({
      identity: {
        user: 'test'
      }
    }));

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

    const invoke = makeHttpRequestInvoker({
      response: {
        status: 204
      }
    });

    await rejects(invoke(invocation), error);

    deepEqual(phases, ['begin', 'ready', 'invoke', 'error', 'end']);
  });
});
