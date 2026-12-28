import type { String } from '@ez4/schema';
import type { Http } from '@ez4/gateway';

export declare class TestService extends Http.Service {
  routes: [
    Http.UseMcpRoute<{
      name: 'test';
      path: 'POST /mcp';
      tools: [
        Http.UseMcpTool<{
          handler: typeof toolHandler;
        }>
      ];
    }>
  ];
}

type ToolIdentityRequest = {
  identity?: ToolIdentity;
};

type ToolArgumentsRequest = {
  arguments: {
    /**
     * @description Message value.
     */
    message: String.Size<1, 10>;
  };
};

declare class ToolIdentity implements Http.Identity {
  userId: string;
}

declare class EmptyResponse implements Http.McpResponse {
  content: [];
}

function toolHandler(_request: Http.McpRequest & ToolIdentityRequest & ToolArgumentsRequest): EmptyResponse {
  return {
    content: []
  };
}
