import type { Service } from '@ez4/common';
import type { HttpProvider } from '../http/provider';
import type { HttpIncoming } from '../http/incoming';
import type { Http } from '../http/contract';
import type { McpRequest } from './request';
import type { McpResponse } from './response';

/**
 * MCP tool handler contract.
 *
 * The generated MCP protocol handler validates arguments before invoking this
 * function and validates structured output when reflected output metadata exists.
 */
export type McpHandler<T extends McpRequest = McpRequest, U extends McpResponse = McpResponse> = (
  request: HttpIncoming<T>,
  context: Service.Context<Http.Service | HttpProvider>
) => Promise<U> | U;
