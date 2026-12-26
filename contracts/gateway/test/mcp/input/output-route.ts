import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [TestMcpRoute];
}

/**
 * @title Test MCP
 * @description MCP route metadata.
 * @instructions Use the configured test tools.
 */
declare class TestMcpRoute implements Http.McpRoute {
  path: 'POST /mcp';
  tools: [];
  runtime: RuntimeType.Node24;
  logLevel: LogLevel.Debug;
  logRetention: 7;
  architecture: ArchitectureType.Arm;
  timeout: 30;
  memory: 512;
  debug: false;
  disabled: true;
  cors: true;
  vpc: true;
  variables: {
    TEST_VAR: 'test-value';
  };
}
