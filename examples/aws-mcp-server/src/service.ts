import type { Http } from '@ez4/gateway';
import type { authorize } from './authorizers/strategies/header';
import type { echoHandler } from './tools/echo';
import type { errorHandler } from './tools/error';
import type { addHandler } from './tools/add';
import type { CustomError } from './errors';

export declare class Mcp extends Http.Service {
  /**
   * Display name for this MCP server.
   */
  name: 'AWS MCP Server';

  /**
   * All MCP routes.
   */
  routes: [
    /**
     * @title EZ4 MCP Server
     * @description Example server demonstrating EZ4 MCP tools over HTTP.
     * @instructions Use the available tools for arithmetic, echoing text, and testing MCP tool error handling.
     */
    Http.UseMcpRoute<{
      /**
       * Stable MCP server and generated handler name.
       */
      name: 'example';

      /**
       * Path of the MCP endpoint.
       */
      path: 'POST /mcp';

      /**
       * Permissions required to access this MCP endpoint.
       */
      permissions: ['mcp:tools'];

      /**
       * Authorizer executed before MCP requests.
       */
      authorizer: typeof authorize;

      /**
       * Internal exceptions whose messages are safe to return to MCP clients.
       */
      mcpErrors: [CustomError];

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
           * Permissions required to discover and call the tool.
           */
          permissions: ['tools:add'];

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
           * Permissions required to discover and call the tool.
           */
          permissions: ['tools:echo'];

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
           * Permissions required to discover and call the tool.
           */
          permissions: ['tools:error'];

          /**
           * Function that demonstrates MCP tool errors.
           */
          handler: typeof errorHandler;
        }>
      ];
    }>
  ];
}
