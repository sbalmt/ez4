import type { PgExecuteStatement } from '@ez4/pgclient';
import type { AnyObject } from '@ez4/utils';

import { Runtime } from '@ez4/runtime';

export const logQuerySuccess = (statement: PgExecuteStatement, transactionId?: string) => {
  const transaction = getTransactionId(transactionId);
  const parameters = getDebugParameters(statement);

  console.debug({
    type: 'PgSQL',
    traceId: Runtime.getTraceId(),
    query: statement.query,
    ...(transaction && {
      transaction
    }),
    ...(parameters && {
      parameters
    })
  });
};

export const logQueryError = (statement: PgExecuteStatement, transactionId?: string) => {
  const transaction = getTransactionId(transactionId);
  const parameters = getDebugParameters(statement);

  console.error({
    type: 'PgSQL',
    traceId: Runtime.getTraceId(),
    query: statement.query,
    ...(transaction && {
      transaction
    }),
    ...(parameters && {
      parameters
    })
  });
};

export const logError = (error: unknown, transactionId?: string) => {
  const transaction = getTransactionId(transactionId);

  console.error({
    type: 'PgSQL',
    traceId: Runtime.getTraceId(),
    ...(transaction && {
      transaction
    }),
    error
  });
};

const getTransactionId = (transactionId: string | undefined) => {
  return transactionId?.substring(0, 8);
};

const getDebugParameters = (statement: PgExecuteStatement) => {
  if (Runtime.isRemote() || !statement.variables?.length) {
    return undefined;
  }

  const parameters: AnyObject = {};

  for (const { name, value } of statement.variables) {
    parameters[name] = value;
  }

  return parameters;
};
