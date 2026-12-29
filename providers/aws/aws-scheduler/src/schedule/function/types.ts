import type { ContextSource, LinkedVariables } from '@ez4/project/library';
import type { CronEventSchema } from '@ez4/scheduler/library';
import type { FunctionParameters } from '@ez4/aws-function';

export type TargetFunction = {
  functionName: string;
  sourceFile: string;
  module?: string;
};

export type TargetEntrypoint = TargetFunction & {
  dependencies: string[];
};

export type TargetFunctionParameters = Omit<
  FunctionParameters,
  'getFunctionFiles' | 'getFunctionBundle' | 'getFunctionHash' | 'getFunctionVariables' | 'sourceFiles' | 'handlerName'
> & {
  handler: TargetEntrypoint;
  middlewares?: TargetFunction[];
  listener?: TargetFunction;
  eventSchema?: CronEventSchema;
  context?: Record<string, ContextSource>;
  variables: (LinkedVariables | undefined)[];
  references?: string[];
  debug?: boolean;
};
