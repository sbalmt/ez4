import type { Http } from '@ez4/gateway';

export declare class TestService1 extends Http.Service {
  // @ts-expect-error MCP route path is required.
  routes: [
    {
      name: 'test';
      tools: [];
    }
  ];
}

// @ts-expect-error MCP route tools are required.
declare class TestRoute implements Http.McpRoute {
  name: 'test';
  path: 'POST /mcp';
}

export declare class TestService2 extends Http.Service {
  // @ts-expect-error MCP route tools are required.
  routes: [TestRoute];
}

export declare class TestService3 extends Http.Service {
  // @ts-expect-error MCP route name is required.
  routes: [
    {
      path: 'POST /mcp';
      tools: [];
    }
  ];
}
