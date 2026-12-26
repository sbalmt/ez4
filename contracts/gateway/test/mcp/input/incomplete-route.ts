import type { Http } from '@ez4/gateway';

export declare class TestService1 extends Http.Service {
  // @ts-expect-error MCP route path is required.
  routes: [
    {
      tools: [];
    }
  ];
}

// @ts-expect-error MCP route tools are required.
declare class TestRoute implements Http.McpRoute {
  path: 'POST /mcp';
}

export declare class TestService2 extends Http.Service {
  // @ts-expect-error MCP route tools are required.
  routes: [TestRoute];
}
