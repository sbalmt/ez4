import type { ArraySchema, ObjectSchema, ScalarSchema, UnionSchema } from '@ez4/schema';
import type { ContextSource, LinkedVariables } from '@ez4/project/library';
import type { McpServerInfo, McpToolDefinition } from '@ez4/gateway/utils';
import type { HttpPreferences } from '@ez4/gateway/library';
import type { FunctionParameters } from '@ez4/aws-function';

export type IntegrationFunction = {
  functionName: string;
  sourceFile: string;
  module?: string;
};

export type IntegrationEntrypoint = IntegrationFunction & {
  dependencies: string[];
};

export type IntegrationFunctionParameters = Omit<
  FunctionParameters,
  'getFunctionFiles' | 'getFunctionBundle' | 'getFunctionHash' | 'getFunctionVariables' | 'sourceFiles' | 'handlerName'
> & {
  type: IntegrationFunctionType;
  handlers: [IntegrationEntrypoint, ...IntegrationEntrypoint[]];
  middlewares?: IntegrationFunction[];
  listener?: IntegrationFunction;
  permissions?: string[];
  preferences?: HttpPreferences;
  headersSchema?: ObjectSchema;
  identitySchema?: ObjectSchema | UnionSchema;
  parametersSchema?: ObjectSchema;
  querySchema?: ObjectSchema;
  bodySchema?: ObjectSchema | UnionSchema | ArraySchema | ScalarSchema;
  responseSchema?: ObjectSchema | UnionSchema | ArraySchema | ScalarSchema;
  errorsMap?: Record<string, number>;
  mcpTools?: McpToolDefinition[];
  mcpErrors?: string[];
  mcpInfo?: McpServerInfo;
  context?: Record<string, ContextSource>;
  variables: (LinkedVariables | undefined)[];
  references?: string[];
  debug?: boolean;
};

export const enum IntegrationFunctionType {
  HttpRequest = 'http-request',
  McpRequest = 'mcp-request',
  WsConnection = 'ws-connection',
  WsMessage = 'ws-message'
}
