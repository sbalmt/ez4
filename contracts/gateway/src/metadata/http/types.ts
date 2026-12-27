import type { ArraySchema, NamingStyle, ObjectSchema, ScalarSchema, UnionSchema } from '@ez4/schema';
import type { DeclarationLabels, FunctionSignature, ServiceListener, ServiceMiddleware } from '@ez4/common/library';
import type { LinkedVariables, ServiceMetadata } from '@ez4/project/library';
import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { AuthorizationType } from '../../services/http/authorization';
import type { HttpPath } from '../../services/http/path';
import type { AuthHandler } from '../auth/types';
import type { McpRoute } from '../mcp/types';
import type { WebProvider } from '../types';

import { createServiceMetadata } from '@ez4/project/library';
import { isEmptyObject } from '@ez4/utils';

export const HttpServiceType = '@ez4/http';

export const HttpImportType = '@ez4/import:http';

export const HttpNamespaceType = 'Http';

export type HttpDataSchema = ObjectSchema | UnionSchema | ArraySchema | ScalarSchema;

export type HttpService = Omit<ServiceMetadata, 'variables' | 'services'> &
  Required<Pick<ServiceMetadata, 'variables' | 'services'>> & {
    type: typeof HttpServiceType;
    file?: string;
    displayName?: string;
    labels?: DeclarationLabels;
    defaults?: HttpDefaults;
    routes: HttpAnyRoute[];
    cache?: HttpCache;
    access?: HttpAccess;
    cors?: HttpCors;
  };

export type HttpImport = ServiceMetadata & {
  type: typeof HttpImportType;
  file?: string;
  reference: string;
  project: string;
  displayName?: string;
  description?: string;
  defaults?: HttpDefaults;
  authorization?: HttpAuthorization;
  routes: HttpAnyRoute[];
};

export type HttpPreferences = {
  namingStyle?: NamingStyle;
};

export type HttpAuthorization = {
  type: AuthorizationType;
  header: string;
  value: string;
};

export type HttpRequest = {
  identity?: ObjectSchema | UnionSchema;
  headers?: ObjectSchema;
  parameters?: ObjectSchema;
  query?: ObjectSchema;
  body?: HttpDataSchema;
};

export type HttpResponse = {
  status: number | number[];
  headers?: ObjectSchema;
  body?: HttpDataSchema;
};

export type HttpHandler = FunctionSignature & {
  provider?: WebProvider;
  response: HttpResponse;
  request?: HttpRequest;
  isolated?: boolean;
};

export type HttpErrors = {
  [name: string]: number;
};

export type HttpAnyRoute = HttpRoute | McpRoute;

export type HttpRoute = HttpDefaults & {
  name?: string;
  path: HttpPath;
  authorizer?: AuthHandler;
  handler: HttpHandler;
  middlewares?: ServiceMiddleware[];
  variables?: LinkedVariables;
  labels?: DeclarationLabels;
  permissions?: string[];
  disabled?: boolean;
  cors?: boolean;
  vpc?: boolean;
};

export type HttpDefaults = {
  middlewares?: ServiceMiddleware[];
  listener?: ServiceListener;
  httpErrors?: HttpErrors;
  preferences?: HttpPreferences;
  architecture?: ArchitectureType;
  runtime?: RuntimeType;
  logRetention?: number;
  logLevel?: LogLevel;
  timeout?: number;
  memory?: number;
  files?: string[];
  debug?: boolean;
};

export type HttpCache = {
  authorizerTTL?: number;
};

export type HttpAccess = {
  logRetention: number;
};

export type HttpCors = {
  allowOrigins: string[];
  allowMethods?: string[];
  allowCredentials?: boolean;
  exposeHeaders?: string[];
  allowHeaders?: string[];
  maxAge?: number;
};

export const isHttpMcpRoute = (route: HttpAnyRoute): route is McpRoute => {
  return 'tools' in route;
};

export const getHttpRoutes = (routes: HttpAnyRoute[]): HttpRoute[] => {
  return routes.filter((route): route is HttpRoute => !isHttpMcpRoute(route));
};

export const isHttpService = (service: ServiceMetadata): service is HttpService => {
  return service.type === HttpServiceType;
};

export const createHttpService = (name: string, file?: string, labels?: DeclarationLabels) => {
  return {
    ...createServiceMetadata<HttpService>(HttpServiceType, name),
    ...(labels && !isEmptyObject(labels) && { labels }),
    ...(file && { file }),
    variables: {},
    services: {}
  };
};

export const isHttpImport = (service: ServiceMetadata): service is HttpImport => {
  return service.type === HttpImportType;
};

export const createHttpImport = (name: string, file?: string, labels?: DeclarationLabels) => {
  return {
    ...createServiceMetadata<HttpImport>(HttpImportType, name, labels),
    ...(file && { file })
  };
};
