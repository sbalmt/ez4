import type { ArchitectureType, LogLevel, RuntimeType } from '@ez4/project';
import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [
    Http.UseRoute<{
      path: 'GET /test-route/{*}';
      handler: typeof testRoute2;
    }>,

    // Inline route.
    Http.UseRoute<{
      path: 'ANY /test-route-1';
      permissions: ['test:read'];
      handler: typeof testRoute1;
      runtime: RuntimeType.Node24;
      logLevel: LogLevel.Debug;
      logRetention: 7;
      disabled: true;
    }>,

    ...[
      // Route reference.
      TestRoute
    ]
  ];
}

declare class TestRoute implements Http.Route {
  path: 'GET /test-route-2';

  permissions: ['test:write'];

  handler: typeof testRoute2;

  timeout: 30;

  memory: 512;

  architecture: ArchitectureType.Arm;

  files: ['path/to/file-a.txt', 'path/to/file-b.json'];

  debug: false;

  variables: {
    TEST_VAR: 'test-literal-value';
  };
}

async function testRoute1(): Promise<Http.SuccessEmptyResponse> {
  return {
    status: 204
  };
}

function testRoute2(): Http.SuccessEmptyResponse {
  return {
    status: 204
  };
}
