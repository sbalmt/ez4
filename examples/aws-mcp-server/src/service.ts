import type { Http } from '@ez4/gateway';
import type { mcpHandler } from './handler';

/**
 * Example of an MCP server deployed with EZ4.
 */
export declare class Mcp extends Http.Service {
  name: 'AWS MCP Server';

  routes: [
    Http.UseRoute<{
      name: 'mcp';
      path: 'POST /mcp';
      handler: typeof mcpHandler;
    }>
  ];
}
