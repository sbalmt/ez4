import type { Environment, Service } from '@ez4/common';
import type { AuthorizationType, Http } from '@ez4/gateway';
import type { NamingStyle } from '@ez4/schema';

export declare class TestService extends Http.Service {
  name: 'Remote API';

  routes: [
    Http.UseRoute<{
      name: 'testRoute';
      path: 'ANY /test-route';
      listener: typeof testListener;
      handler: typeof testHandler;
    }>,
    Http.UseMcpRoute<{
      name: 'mcp';
      path: 'POST /mcp';
      tools: [
        Http.UseMcpTool<{
          handler: typeof testTool;
        }>
      ];
    }>
  ];

  defaults: Http.UseDefaults<{
    preferences: {
      namingStyle: NamingStyle.Preserve;
    };
  }>;

  services: {
    selfClient: Environment.Service<TestService>;
  };
}

function testListener(): void {}

function testHandler(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}

declare class ToolRequest implements Http.McpRequest {
  arguments: {
    value: string;
  };
}

declare class ToolResponse implements Http.McpResponse {
  content: [
    {
      text: string;
    }
  ];
}

function testTool({ arguments: { value } }: ToolRequest, _context: Service.Context<TestService>): ToolResponse {
  return {
    content: [
      {
        text: value
      }
    ]
  };
}

/**
 * @description Import API gateway.
 */
export declare class TestImport extends Http.Import<TestService> {
  project: 'name from project in ez4.project.js';

  authorization: Http.UseAuthorization<{
    type: AuthorizationType.Bearer;
    header: 'x-custom-api';
    value: 'secret';
  }>;
}
