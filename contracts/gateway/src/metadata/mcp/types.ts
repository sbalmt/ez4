import type { DeclarationLabels, FunctionSignature, ServiceMiddleware } from '@ez4/common/library';
import type { AnySchema, ObjectSchema, UnionSchema } from '@ez4/schema';
import type { LinkedVariables } from '@ez4/project/library';
import type { HttpPath } from '../../services/http/path';
import type { HttpDefaults } from '../http/types';
import type { AuthHandler } from '../auth/types';
import type { WebProvider } from '../types';

export type McpRequest = {
  identity?: ObjectSchema | UnionSchema;
  arguments: AnySchema;
};

export type McpResponse = {
  schema?: AnySchema;
};

export type McpHandler = FunctionSignature & {
  provider?: WebProvider;
  request: McpRequest;
  response: McpResponse;
  isolated?: boolean;
};

export type McpTool = {
  name?: string;
  permissions?: string[];
  labels?: DeclarationLabels;
  handler: McpHandler;
};

export type McpRoute = Omit<HttpDefaults, 'httpErrors'> & {
  name: string;
  path: HttpPath;
  tools: McpTool[];
  authorizer?: AuthHandler;
  middlewares?: ServiceMiddleware[];
  variables?: LinkedVariables;
  labels?: DeclarationLabels;
  mcpErrors?: string[];
  permissions?: string[];
  disabled?: boolean;
  cors?: boolean;
  vpc?: boolean;
};
