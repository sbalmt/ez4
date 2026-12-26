import type { Environment } from '@ez4/common';
import type { Http } from '@ez4/gateway';

export declare class AuthProvider implements Http.AuthProvider {
  variables: {
    MCP_API_KEY: Environment.VariableOrValue<'MCP_API_KEY', 'ez4-mcp-key'>;
  };

  services: {
    variables: Environment.ServiceVariables;
  };
}
