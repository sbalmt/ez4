import type { AuthHandler, HttpHandler, HttpService, McpRoute, WsHandler, WsService } from '@ez4/gateway/library';
import type { DeployOptions } from '@ez4/project/library';

import { getServiceName } from '@ez4/project/library';
import { toKebabCase } from '@ez4/utils';

export const getFunctionName = (
  service: HttpService | WsService,
  functionType: AuthHandler | HttpHandler | WsHandler,
  options: DeployOptions
) => {
  const functionName = toKebabCase(functionType.name);

  return `${getServiceName(service, options)}-${functionName}`;
};

export const getDisplayName = (displayName: string, branchName?: string) => {
  return branchName ? `${displayName} [${branchName}]` : displayName;
};

export const getInternalName = (service: HttpService | WsService, suffixName: string) => {
  return `${toKebabCase(service.name)}-${toKebabCase(suffixName)}`;
};

export const getMcpInternalName = (service: HttpService, route: McpRoute) => {
  return `${toKebabCase(service.name)}-mcp-${getMcpRouteName(route)}`;
};

export const getMcpFunctionName = (service: HttpService, route: McpRoute, options: DeployOptions) => {
  return `${getServiceName(service, options)}-mcp-${getMcpRouteName(route)}`;
};

const getMcpRouteName = (route: McpRoute) => {
  return toKebabCase(route.path.split(' ', 2)[1]);
};
