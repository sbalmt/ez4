import type { PgClientDriver, PgExecuteOptions, PgExecuteStatement } from '@ez4/pgclient';
import type { AnySchema } from '@ez4/schema';
import type { Arn } from '@ez4/aws-common';

import {
  RDSDataClient,
  BeginTransactionCommand,
  RollbackTransactionCommand,
  CommitTransactionCommand,
  ExecuteStatementCommand,
  DecimalReturnType,
  LongReturnType
} from '@aws-sdk/client-rds-data';

import { DatabaseResumingException } from '@aws-sdk/client-rds-data';
import { logError, logQueryError, logQuerySuccess } from '@ez4/pgclient/driver';
import { DuplicateUniqueKeyError } from '@ez4/pgclient';
import { parseRecords } from '@ez4/pgclient/utils';
import { Tasks, Wait } from '@ez4/utils';
import { Runtime } from '@ez4/runtime';

import { detectFieldData, prepareFieldData, parseRecordsWithMetadata, parseRecordsWithColumns } from '../fields';
import { isAuthenticationException, isDuplicateUniqueKeyException } from '../errors';

const TRANSACTIONS = new Map<string, TransactionState>();

const CONNECTION = new RDSDataClient({
  retryMode: 'adaptive',
  maxAttempts: 10
});

const enum TransactionStatus {
  Active = 'active',
  Commit = 'commit',
  Rollback = 'rollback',
  Failed = 'failed'
}

type TransactionState = {
  status: TransactionStatus;
  queue: Tasks.Queue;
};

export type ApiClientConnection = {
  database: string;
  resourceArn: Arn;
  secretArn: Arn;
};

export class ApiClientDriver implements PgClientDriver {
  constructor(private connection: ApiClientConnection) {}

  async executeStatement(statement: PgExecuteStatement, options?: PgExecuteOptions) {
    const transactionId = options?.transactionId;

    if (!transactionId) {
      return this.executeRequest(statement, options);
    }

    const transaction = getTransaction(transactionId);

    if (transaction.status !== TransactionStatus.Active) {
      throw new Error(`Transaction '${transactionId}' is not accepting queries.`);
    }

    return transaction.queue.run(async () => {
      if (transaction.status === TransactionStatus.Rollback || transaction.status === TransactionStatus.Failed) {
        throw new Error(`Transaction '${transactionId}' is not accepting queries.`);
      }

      try {
        return await this.executeRequest(statement, options);
      } catch (error) {
        failTransaction(transaction);
        throw error;
      }
    });
  }

  private async executeRequest(statement: PgExecuteStatement, options?: PgExecuteOptions) {
    const transactionId = options?.transactionId;

    try {
      return await withRetryOnFailures(async () => {
        const { metadata } = statement;

        const result = await CONNECTION.send(
          new ExecuteStatementCommand({
            ...this.connection,
            includeResultMetadata: !metadata?.columns.length,
            continueAfterTimeout: options?.noTimeout,
            parameters: statement.variables,
            sql: statement.query,
            transactionId,
            resultSetOptions: {
              decimalReturnType: DecimalReturnType.DOUBLE_OR_LONG,
              longReturnType: LongReturnType.LONG
            }
          })
        );

        const { records: rawRecords, columnMetadata, numberOfRecordsUpdated } = result;

        if (options?.debug || Runtime.isDebug()) {
          logQuerySuccess(statement, transactionId);
        }

        if (!rawRecords) {
          return {
            rows: numberOfRecordsUpdated,
            records: []
          };
        }

        const records = metadata?.columns
          ? parseRecordsWithColumns(rawRecords, metadata.columns)
          : columnMetadata
            ? parseRecordsWithMetadata(rawRecords, columnMetadata)
            : undefined;

        if (!records) {
          return {
            rows: numberOfRecordsUpdated,
            records: []
          };
        }

        if (metadata) {
          return {
            records: parseRecords(records, metadata),
            rows: numberOfRecordsUpdated
          };
        }

        return {
          rows: numberOfRecordsUpdated,
          records
        };
      });
    } catch (error) {
      if (!options?.noErrorLog) {
        logQueryError(statement, transactionId);
      }

      if (isDuplicateUniqueKeyException(error)) {
        throw new DuplicateUniqueKeyError(error);
      }

      throw error;
    }
  }

  async executeStatements(statements: PgExecuteStatement[], options?: PgExecuteOptions) {
    const results = [];

    for (const statement of statements) {
      const result = await this.executeStatement(statement, options);

      results.push(result);
    }

    return results;
  }

  async executeTransaction(statements: PgExecuteStatement[], options?: PgExecuteOptions) {
    const transactionId = await this.beginTransaction();

    try {
      const results = await this.executeStatements(statements, {
        ...options,
        transactionId
      });

      await this.commitTransaction(transactionId);

      return results;
    } catch (transactionError) {
      try {
        await this.rollbackTransaction(transactionId);
      } catch (rollbackError) {
        logError(rollbackError, transactionId);
      }

      throw transactionError;
    }
  }

  async beginTransaction() {
    const transactionId = await withRetryOnFailures(async () => {
      const { transactionId } = await CONNECTION.send(new BeginTransactionCommand(this.connection));

      if (!transactionId) {
        throw new Error('Data API did not return a transaction ID.');
      }

      return transactionId;
    });

    TRANSACTIONS.set(transactionId, {
      status: TransactionStatus.Active,
      queue: new Tasks.Queue({
        concurrency: 1
      })
    });

    return transactionId;
  }

  async commitTransaction(transactionId: string) {
    const transaction = getTransaction(transactionId);

    if (transaction.status === TransactionStatus.Failed) {
      throw new Error(`Transaction '${transactionId}' cannot be committed after a query failed.`);
    }

    if (transaction.status !== TransactionStatus.Active) {
      throw new Error(`Transaction '${transactionId}' is already closing.`);
    }

    try {
      transaction.status = TransactionStatus.Commit;

      await transaction.queue.run(async () => {
        if (transaction.status === TransactionStatus.Failed) {
          throw new Error(`Transaction '${transactionId}' cannot be committed after a query failed.`);
        }

        if (transaction.status !== TransactionStatus.Commit) {
          throw new Error(`Transaction '${transactionId}' is already closing.`);
        }

        await CONNECTION.send(
          new CommitTransactionCommand({
            ...this.connection,
            transactionId
          })
        );
      });

      TRANSACTIONS.delete(transactionId);
    } catch (error) {
      failTransaction(transaction);
      throw error;
    }
  }

  async rollbackTransaction(transactionId: string) {
    const transaction = getTransaction(transactionId);

    if (transaction.status !== TransactionStatus.Active && transaction.status !== TransactionStatus.Failed) {
      throw new Error(`Transaction '${transactionId}' is already closing.`);
    }

    try {
      transaction.status = TransactionStatus.Rollback;

      await transaction.queue.run(() => {
        return CONNECTION.send(
          new RollbackTransactionCommand({
            ...this.connection,
            transactionId
          })
        );
      });
    } finally {
      TRANSACTIONS.delete(transactionId);
    }
  }

  prepareVariable(name: string, value: unknown, schema?: AnySchema, nested?: boolean) {
    if (schema) {
      return prepareFieldData(name, value, schema, nested);
    }

    return detectFieldData(name, value, nested);
  }
}

const getTransaction = (transactionId: string) => {
  const transaction = TRANSACTIONS.get(transactionId);

  if (!transaction) {
    throw new Error(`Transaction '${transactionId}' wasn't found.`);
  }

  return transaction;
};

const failTransaction = (transaction: TransactionState) => {
  if (transaction.status !== TransactionStatus.Rollback) {
    transaction.status = TransactionStatus.Failed;
  }
};

const withRetryOnFailures = async <T>(callback: () => Promise<T>) => {
  return Wait.until(
    async () => {
      try {
        return await callback();
      } catch (error) {
        if (error instanceof DatabaseResumingException) {
          return Wait.RetryAttempt;
        }

        if (isAuthenticationException(error)) {
          return Wait.RetryAttempt;
        }

        throw error;
      }
    },
    {
      minDelay: 1,
      maxDelay: 10,
      attempts: 5
    }
  );
};
