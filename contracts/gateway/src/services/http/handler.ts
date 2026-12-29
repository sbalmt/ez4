import type { Service } from '@ez4/common';
import type { HttpResponse } from './response';
import type { HttpRequest } from './request';
import type { HttpIncoming } from './incoming';
import type { HttpProvider } from './provider';
import type { Http } from './contract';

/**
 * HTTP request handler.
 */
export type HttpHandler<T extends HttpRequest> = (
  request: HttpIncoming<T>,
  context: Service.Context<Http.Service | HttpProvider>
) => Promise<HttpResponse> | HttpResponse;
