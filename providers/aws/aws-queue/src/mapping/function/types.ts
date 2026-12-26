import type { ContextSource, LinkedVariables } from '@ez4/project/library';
import type { QueueMessageSchema } from '@ez4/queue/library';
import type { FunctionParameters } from '@ez4/aws-function';

export type QueueFunction = {
  functionName: string;
  sourceFile: string;
  module?: string;
};

export type QueueEntrypoint = QueueFunction & {
  dependencies: string[];
};

export type QueueBackoff = {
  attempts: number;
  minDelay: number;
  maxDelay: number;
};

export type QueueFunctionParameters = Omit<
  FunctionParameters,
  'getFunctionFiles' | 'getFunctionBundle' | 'getFunctionHash' | 'getFunctionVariables' | 'sourceFiles' | 'handlerName'
> & {
  handler: QueueEntrypoint;
  middlewares?: QueueFunction[];
  listener?: QueueFunction;
  messageSchema?: QueueMessageSchema;
  context?: Record<string, ContextSource>;
  variables: (LinkedVariables | undefined)[];
  references?: string[];
  backoff: QueueBackoff;
  debug?: boolean;
};
