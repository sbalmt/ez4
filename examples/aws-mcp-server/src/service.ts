import type { Http } from '@ez4/gateway';
import type { echoHandler } from './tools/echo';
import type { errorHandler } from './tools/error';
import type { addHandler } from './tools/add';

/**
 * Example of an MCP server deployed with EZ4.
 *
 * @summary EZ4 MCP Server
 * @description Example server demonstrating EZ4 MCP tools over Streamable HTTP.
 * @instructions Use the available tools for arithmetic, echoing text, and testing MCP tool error handling.
 */
export declare class Mcp extends Http.Service {
  /**
   * Display name for this MCP server.
   */
  name: 'AWS MCP Server';

  /**
   * All MCP routes.
   */
  routes: [
    Http.UseMcpRoute<{
      /**
       * Path of the MCP endpoint.
       */
      path: 'POST /mcp';

      /**
       * Tools exposed through this MCP endpoint.
       */
      tools: [
        Http.UseMcpTool<{
          /**
           * Stable client-facing tool name.
           */
          name: 'add';

          /**
           * Function that handles add tool calls.
           */
          handler: typeof addHandler;
        }>,

        Http.UseMcpTool<{
          /**
           * Stable client-facing tool name.
           */
          name: 'echo';

          /**
           * Function that handles echo tool calls.
           */
          handler: typeof echoHandler;
        }>,

        Http.UseMcpTool<{
          /**
           * Stable client-facing tool name.
           */
          name: 'error';

          /**
           * Function that demonstrates MCP tool errors.
           */
          handler: typeof errorHandler;
        }>
      ];
    }>
  ];
}
