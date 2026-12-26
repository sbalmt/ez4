import type { Service as CommonService } from '@ez4/common';
import type { LinkedVariables } from '@ez4/project/library';
import type { McpRequest as HttpMcpRequest } from '../mcp/request';
import type { McpResponse as HttpMcpResponse } from '../mcp/response';
import type { McpHandler as HttpMcpHandler } from '../mcp/handler';
import type { McpRoute as HttpMcpRoute } from '../mcp/route';
import type { McpTool as HttpMcpTool } from '../mcp/tool';
import type { AuthProvider as HttpAuthProvider } from '../auth/provider';
import type { AuthResponse as HttpAuthResponse } from '../auth/response';
import type { AuthIncoming as HttpAuthIncoming } from '../auth/incoming';
import type { AuthRequest as HttpAuthRequest } from '../auth/request';
import type { AuthIdentity } from '../auth/identity';
import type { AuthCache } from '../auth/cache';
import type { WebHeaders } from '../headers';
import type { WebQueryStrings } from '../query';
import type { WebPathParameters } from '../parameters';
import type { WebJsonBody, WebRawBody } from '../body';
import type { WebPreferences } from '../preferences';
import type { HttpSuccessStatuses, HttpSuccessEmptyResponse, HttpSuccessResponse, HttpEmptyRequest } from './utils';
import type { HttpAuthorization } from './authorization';
import type { HttpDefaults } from './defaults';
import type { HttpProvider } from './provider';
import type { HttpListener } from './listener';
import type { HttpMiddleware } from './middleware';
import type { HttpIncoming } from './incoming';
import type { HttpRequest } from './request';
import type { HttpResponse } from './response';
import type { HttpHandler } from './handler';
import type { HttpRoute } from './route';
import type { HttpClient } from './client';
import type { HttpAccess } from './access';
import type { HttpErrors } from './errors';
import type { HttpCors } from './cors';

/**
 * Provide all contracts for a self-managed HTTP service.
 */
export namespace Http {
  export type Headers = WebHeaders;
  export type Identity = AuthIdentity;

  export type PathParameters = WebPathParameters;
  export type QueryStrings = WebQueryStrings;
  export type JsonBody = WebJsonBody;
  export type RawBody = WebRawBody;

  export type Preferences = WebPreferences;
  export type Cache = AuthCache;

  export type Access = HttpAccess;
  export type Authorization = HttpAuthorization;
  export type Errors = HttpErrors;
  export type Cors = HttpCors;

  export type Request = HttpRequest;
  export type AuthRequest = HttpAuthRequest;
  export type McpRequest = HttpMcpRequest;

  export type Response = HttpResponse;
  export type AuthResponse = HttpAuthResponse;
  export type McpResponse = HttpMcpResponse;

  export type Provider = HttpProvider;
  export type AuthProvider = HttpAuthProvider;

  export type Incoming<T extends Request | McpRequest> = HttpIncoming<T>;
  export type AuthIncoming<T extends AuthRequest> = HttpAuthIncoming<T>;

  export type Handler<T extends Request> = HttpHandler<T>;
  export type McpHandler<T extends McpRequest = McpRequest, U extends McpResponse = McpResponse> = HttpMcpHandler<T, U>;

  export type Middleware<T extends Request> = HttpMiddleware<T>;
  export type Listener<T extends Request> = HttpListener<T>;

  export type Route<T extends Request = Request, U extends AuthRequest = AuthRequest> = HttpRoute<T, U>;
  export type McpRoute<T extends McpTool<any, any> = McpTool<any, any>, U extends AuthRequest = AuthRequest> = HttpMcpRoute<T, U>;

  export type Defaults<T extends Request = Request> = HttpDefaults<T>;

  export type ServiceEvent<T extends Request = Request> = CommonService.AnyEvent<Incoming<T>>;

  export type SuccessEmptyResponse<S extends HttpSuccessStatuses = 204> = HttpSuccessEmptyResponse<S>;
  export type SuccessResponse<S extends HttpSuccessStatuses, T extends JsonBody | RawBody> = HttpSuccessResponse<S, T>;
  export type EmptyRequest = HttpEmptyRequest;

  export type McpTool<T extends McpRequest = McpRequest, U extends McpResponse = McpResponse> = HttpMcpTool<T, U>;

  /**
   * MCP Route definition.
   */
  export type UseMcpRoute<T extends McpRoute<any, any>> = T;

  /**
   * MCP Tool definition.
   */
  export type UseMcpTool<T extends McpTool<any, any>> = T;

  /**
   * HTTP Route definition.
   */
  export type UseRoute<T extends Route<any, any>> = T;

  /**
   * HTTP Defaults definition.
   */
  export type UseDefaults<T extends Defaults<any>> = T;

  /**
   * HTTP Preferences definition.
   */
  export type UsePreferences<T extends Preferences> = T;

  /**
   * HTTP Authorization definition.
   */
  export type UseAuthorization<T extends Authorization> = T;

  /**
   * HTTP Cache definition.
   */
  export type UseCache<T extends Cache> = T;

  /**
   * HTTP Access definition.
   */
  export type UseAccess<T extends Access> = T;

  /**
   * HTTP CORS definition.
   */
  export type UseCors<T extends Cors> = T;

  /**
   * HTTP service.
   */
  export declare abstract class Service implements CommonService.Provider {
    /**
     * All routes associated to the gateway.
     */
    abstract readonly routes: (Route<any, any> | McpRoute<any, any>)[];

    /**
     * Display name for the service.
     */
    readonly name?: string;

    /**
     * Default gateway parameters.
     */
    readonly defaults?: Defaults<any>;

    /**
     * CORS configuration for all routes.
     */
    readonly cors?: Cors;

    /**
     * Cache configuration for authorizers.
     */
    readonly cache?: Cache;

    /**
     * Access configuration for logs.
     */
    readonly access?: Access;

    /**
     * Variables associated to all routes.
     */
    readonly variables?: LinkedVariables;

    /**
     * Service client.
     */
    readonly client: HttpClient<Service>;

    /**
     * No service options available.
     */
    readonly options: never;
  }

  /**
   * Imported HTTP service.
   */
  export declare abstract class Import<T extends Service> implements CommonService.Provider {
    /**
     * Name of the imported project defined in the project options file.
     */
    abstract readonly project: string;

    /**
     * Imported service reference.
     */
    readonly reference: T;

    /**
     * Authorization configuration.
     */
    readonly authorization?: Authorization;

    /**
     * All routes attached to the imported service (do not replace).
     */
    readonly routes: T['routes'];

    /**
     * Display name for the service imported service (do not replace).
     */
    readonly name: T['name'];

    /**
     * All default configurations attached to the imported service (do not replace).
     */
    readonly defaults: T['defaults'];

    /**
     * Imported service client (do not replace).
     */
    readonly client: HttpClient<T>;

    /**
     * No service options available.
     */
    readonly options: never;

    /**
     * Variables are not allowed.
     */
    readonly variables: never;

    /**
     * Services are not allowed.
     */
    readonly service: never;
  }
}
