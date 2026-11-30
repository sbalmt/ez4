import type { ApiClientConnection } from '../src/client/drivers/api';

import { deepEqual, equal, rejects } from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  BeginTransactionCommand,
  CommitTransactionCommand,
  RollbackTransactionCommand,
  ExecuteStatementCommand,
  RDSDataClient
} from '@aws-sdk/client-rds-data';

import { ApiClientDriver } from '../src/client/drivers/api';

const connection: ApiClientConnection = {
  secretArn: 'arn:aws:secretsmanager:region:account:secret',
  resourceArn: 'arn:aws:rds:region:account:cluster',
  database: 'database'
};

const deferred = () => {
  let release: () => void = () => {};

  const promise = new Promise<void>((resolve) => {
    release = resolve;
  });

  return {
    promise,
    release
  };
};

describe('aurora data api transaction queue', () => {
  it('serializes each transaction independently and waits before commit', async (context) => {
    const firstStarted = deferred();
    const releaseFirst = deferred();

    const calls: string[] = [];

    let nextId = 0;

    context.mock.method(RDSDataClient.prototype, 'send', async (command: unknown) => {
      if (command instanceof BeginTransactionCommand) {
        return { transactionId: `transaction-${++nextId}` };
      }

      if (command instanceof ExecuteStatementCommand) {
        calls.push(command.input.sql ?? '');

        if (command.input.sql === 'first') {
          firstStarted.release();
          await releaseFirst.promise;
        }

        return {};
      }

      if (command instanceof CommitTransactionCommand) {
        calls.push(`commit:${command.input.transactionId}`);
        return {};
      }

      throw new Error('Unexpected command.');
    });

    const driver = new ApiClientDriver(connection);
    const anotherDriver = new ApiClientDriver(connection);

    const firstId = await driver.beginTransaction();
    const secondId = await driver.beginTransaction();

    const first = driver.executeStatement({ query: 'first' }, { transactionId: firstId });

    await firstStarted.promise;

    const second = anotherDriver.executeStatement({ query: 'second' }, { transactionId: firstId });
    const independent = driver.executeStatement({ query: 'independent' }, { transactionId: secondId });
    const outside = driver.executeStatement({ query: 'outside' });

    const commit = anotherDriver.commitTransaction(firstId);

    await Promise.all([independent, outside]);

    deepEqual(calls, ['first', 'independent', 'outside']);

    await rejects(driver.executeStatement({ query: 'late' }, { transactionId: firstId }), /not accepting queries/);

    releaseFirst.release();

    await Promise.all([first, second, commit]);

    deepEqual(calls, ['first', 'independent', 'outside', 'second', `commit:${firstId}`]);

    await rejects(driver.executeStatement({ query: 'closed' }, { transactionId: firstId }), /wasn't found/);

    await driver.commitTransaction(secondId);
  });

  it('skips queued queries after failure and rolls back after the active request', async (context) => {
    const failure = new Error('Query failed.');

    const started = deferred();
    const release = deferred();

    const calls: string[] = [];

    context.mock.method(RDSDataClient.prototype, 'send', async (command: unknown) => {
      if (command instanceof BeginTransactionCommand) {
        return { transactionId: 'transaction' };
      }

      if (command instanceof ExecuteStatementCommand) {
        calls.push(command.input.sql ?? '');
        started.release();

        await release.promise;

        throw failure;
      }

      if (command instanceof RollbackTransactionCommand) {
        calls.push('rollback');
        return {};
      }

      throw new Error('Unexpected command.');
    });

    const driver = new ApiClientDriver(connection);

    const transactionId = await driver.beginTransaction();

    const first = driver.executeStatement({ query: 'first' }, { transactionId, noErrorLog: true });

    await started.promise;

    const second = driver.executeStatement({ query: 'second' }, { transactionId, noErrorLog: true });

    const firstRejected = rejects(first, failure);
    const secondRejected = rejects(second, /not accepting queries/);

    const rollback = driver.rollbackTransaction(transactionId);

    deepEqual(calls, ['first']);

    release.release();

    await Promise.all([firstRejected, secondRejected, rollback]);

    deepEqual(calls, ['first', 'rollback']);

    await rejects(driver.executeStatement({ query: 'closed' }, { transactionId }), /wasn't found/);
  });

  it('does not commit when a queued query fails', async (context) => {
    const failure = new Error('Query failed.');

    let commits = 0;
    let rollbacks = 0;

    context.mock.method(RDSDataClient.prototype, 'send', async (command: unknown) => {
      if (command instanceof BeginTransactionCommand) {
        return { transactionId: 'transaction' };
      }

      if (command instanceof ExecuteStatementCommand) {
        throw failure;
      }

      if (command instanceof CommitTransactionCommand) {
        commits++;
        return {};
      }

      if (command instanceof RollbackTransactionCommand) {
        rollbacks++;
        return {};
      }

      throw new Error('Unexpected command.');
    });

    const driver = new ApiClientDriver(connection);

    const transactionId = await driver.beginTransaction();

    const query = driver.executeStatement({ query: 'first' }, { transactionId, noErrorLog: true });
    const queued = driver.executeStatement({ query: 'second' }, { transactionId, noErrorLog: true });

    const commit = driver.commitTransaction(transactionId);

    const queuedRejected = rejects(queued, /not accepting queries/);
    const commitRejected = rejects(commit, /cannot be committed/);
    const queryRejected = rejects(query, failure);

    await Promise.all([queryRejected, queuedRejected, commitRejected]);

    await driver.rollbackTransaction(transactionId);

    equal(commits, 0);
    equal(rollbacks, 1);
  });

  it('removes the transaction after a failed rollback attempt', async (context) => {
    const failure = new Error('Rollback failed.');

    context.mock.method(RDSDataClient.prototype, 'send', async (command: unknown) => {
      if (command instanceof BeginTransactionCommand) {
        return { transactionId: 'transaction' };
      }

      if (command instanceof RollbackTransactionCommand) {
        throw failure;
      }

      throw new Error('Unexpected command.');
    });

    const driver = new ApiClientDriver(connection);

    const transactionId = await driver.beginTransaction();

    await rejects(driver.rollbackTransaction(transactionId), failure);

    await rejects(driver.rollbackTransaction(transactionId), /wasn't found/);
  });

  it('preserves the transaction failure when rollback also fails', async (context) => {
    const rollbackFailure = new Error('Rollback failed.');
    const commitFailure = new Error('Commit failed.');

    const logs: { error: Error }[] = [];

    context.mock.method(console, 'error', (details: { error: Error }) => {
      logs.push(details);
    });

    context.mock.method(RDSDataClient.prototype, 'send', async (command: unknown) => {
      if (command instanceof BeginTransactionCommand) {
        return { transactionId: 'transaction' };
      }

      if (command instanceof ExecuteStatementCommand) {
        return {};
      }

      if (command instanceof CommitTransactionCommand) {
        throw commitFailure;
      }

      if (command instanceof RollbackTransactionCommand) {
        throw rollbackFailure;
      }

      throw new Error('Unexpected command.');
    });

    const driver = new ApiClientDriver(connection);

    await rejects(driver.executeTransaction([{ query: 'statement' }]), commitFailure);

    equal(logs.length, 1);
    equal(logs[0].error, rollbackFailure);
  });
});
