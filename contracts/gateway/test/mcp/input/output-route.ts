import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { Http } from '@ez4/gateway';

class TestMcpError extends Error {}

export declare class TestService extends Http.Service {
  routes: [
    /**
     * @title Inline MCP
     * @description Inline MCP route metadata.
     * @instructions Use the inline MCP tools.
     */
    Http.UseMcpRoute<{
      name: 'inline';
      path: 'POST /mcp';
      mcpErrors: [TestMcpError];
      runtime: RuntimeType.Node24;
      logRetention: 7;
      disabled: true;
      timeout: 30;
      memory: 512;
      tools: [];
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
  name: 'declared';
  path: 'POST /declared-mcp';
  mcpErrors: [TestMcpError];
  logLevel: LogLevel.Debug;
  architecture: ArchitectureType.Arm;
  debug: false;
  cors: true;
  vpc: true;
  tools: [];
}
