import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [
    /**
     * @title Inline MCP
     * @description Inline MCP route metadata.
     * @instructions Use the inline MCP tools.
     */
    Http.UseMcpRoute<{
      path: 'POST /mcp';
      tools: [];
      runtime: RuntimeType.Node24;
      logRetention: 7;
      timeout: 30;
      memory: 512;
      disabled: true;
      variables: {
        TEST_VAR: 'test-value';
      };
    }>,
    DeclaredMcpRoute
  ];
}

/**
 * @title Declared MCP
 * @description Declared MCP route metadata.
 * @instructions Use the declared MCP tools.
 */
declare class DeclaredMcpRoute implements Http.McpRoute {
  path: 'POST /declared-mcp';
  tools: [];
  logLevel: LogLevel.Debug;
  architecture: ArchitectureType.Arm;
  debug: false;
  cors: true;
  vpc: true;
}
