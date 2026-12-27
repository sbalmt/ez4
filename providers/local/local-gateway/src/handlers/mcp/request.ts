import type { EmulateServiceContext, EmulatorResponse, ServeOptions } from '@ez4/project/library';
import type { JsonRpcRequest, McpToolResult } from '@ez4/gateway/utils';
import type { HttpService, McpTool } from '@ez4/gateway/library';
import type { AnyObject } from '@ez4/utils';
import type { Http } from '@ez4/gateway';
import type { MatchingMcpRoute } from '../../utils/route';

import { getJsonSchema } from '@ez4/jsonschema';
import { Runtime } from '@ez4/runtime';

import {
  isJsonRpcRequest,
  parseJsonRpcRequestBody,
  hasRequiredPermissions,
  resolveMcpToolCallParameters,
  resolveMcpToolError
} from '@ez4/gateway/utils';

import {
  McpError,
  McpInternalError,
  McpInvalidParamsError,
  McpInvalidRequestError,
  McpMethodNotFoundError,
  McpParseError,
  McpProtocol
} from '@ez4/gateway';

import { getMcpEmptyResponse, getMcpErrorResponse, getMcpSuccessResponse } from '../../utils/mcp/response';
import { reconstructMcpError } from '../../utils/mcp/errors';
import { invokeGatewayModule } from '../../utils/module';

type McpToolInvoker = (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute,
  tool: McpTool,
  argumentsValue: AnyObject | undefined,
  identity?: Http.Identity
) => Promise<McpToolResult>;

export const processMcpRequest = async (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute,
  permissions?: string[],
  identity?: Http.Identity
): Promise<EmulatorResponse> => {
  const message = parseJsonRpcRequestBody(route.body);

  if (message instanceof Error) {
    return getMcpErrorResponse(undefined, new McpParseError(undefined, { reason: message.message }));
  }

  if (!isJsonRpcRequest(message)) {
    return getMcpErrorResponse(null, new McpInvalidRequestError());
  }

  if (message.id === undefined) {
    return getMcpEmptyResponse();
  }

  try {
    const result = await processMcpMethod(service, options, context, route, message, permissions, identity);

    return getMcpSuccessResponse(message.id, result);
  } catch (error) {
    if (error instanceof McpError) {
      return getMcpErrorResponse(message.id, error);
    }

    const internalError = new McpInternalError(undefined, {
      reason: error instanceof Error ? error.message : String(error)
    });

    return getMcpErrorResponse(message.id, internalError);
  }
};

const processMcpMethod = async (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute,
  message: JsonRpcRequest,
  permissions: string[] | undefined,
  identity: Http.Identity | undefined
) => {
  switch (message.method) {
    default: {
      throw new McpMethodNotFoundError();
    }

    case 'initialize': {
      return processInitialize(service, route);
    }

    case 'tools/list': {
      return processToolList(route, permissions);
    }

    case 'tools/call': {
      return processToolCall(service, options, context, route, message.params, identity, permissions);
    }

    case 'ping': {
      return {};
    }
  }
};

const processInitialize = (service: HttpService, route: MatchingMcpRoute) => {
  const { displayName } = service;

  return {
    protocolVersion: McpProtocol.Version,
    instructions: route.labels?.instructions ?? service.labels?.instructions,
    serverInfo: {
      name: service.name,
      title: route.labels?.title ?? service.labels?.title ?? displayName,
      description: route.labels?.description ?? route.labels?.summary ?? service.labels?.description ?? service.labels?.summary,
      version: Runtime.getReleaseVersion()
    },
    capabilities: {
      tools: {}
    }
  };
};

const processToolList = (route: MatchingMcpRoute, permissions: string[] | undefined) => {
  const schemaOptions = {
    namingStyle: route.preferences?.namingStyle
  };

  return {
    tools: route.tools
      .filter((tool) => {
        return hasRequiredPermissions(permissions, tool.permissions);
      })
      .map(({ name, labels, handler }) => {
        return {
          name: name ?? handler.name,
          title: labels?.title ?? handler.labels.title,
          description: labels?.description ?? labels?.summary ?? handler.labels.description ?? handler.labels.summary,
          inputSchema: getJsonSchema(handler.request.arguments, schemaOptions),
          outputSchema: handler.response.schema && getJsonSchema(handler.response.schema, schemaOptions)
        };
      })
  };
};

const processToolCall = async (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute,
  params: unknown,
  identity: Http.Identity | undefined,
  permissions: string[] | undefined
) => {
  const { name, arguments: argumentsValue } = await resolveMcpToolCallParameters(params);

  const tool = route.tools.find(({ name: toolName, handler }) => (toolName ?? handler.name) === name);

  if (!tool || !hasRequiredPermissions(permissions, tool.permissions)) {
    throw new McpInvalidParamsError(`Unknown tool: ${name}`);
  }

  try {
    return await invokeMcpTool(service, options, context, route, tool, argumentsValue, identity);
  } catch (error) {
    if (!(error instanceof McpError)) {
      return resolveMcpToolError(error);
    }

    throw error;
  }
};

const invokeMcpTool: McpToolInvoker = async (service, options, context, route, tool, argumentsValue, identity) => {
  const { handler } = tool;
  const { provider } = handler;

  const targetMiddlewares = [...(service.defaults?.middlewares ?? []), ...(route.middlewares ?? [])];
  const targetPreferences = route.preferences ?? service.defaults?.preferences;

  return invokeGatewayModule<McpToolResult>(
    options,
    context,
    {
      handler,
      middlewares: targetMiddlewares,
      listener: route.listener ?? service.defaults?.listener,
      services: provider?.services,
      timeout: route.timeout ?? service.defaults?.timeout,
      memory: route.memory ?? service.defaults?.memory,
      errors: reconstructMcpError,
      variables: {
        ...service.variables,
        ...route.variables,
        ...provider?.variables
      },
      invoker: {
        name: 'makeMcpToolInvoker',
        options: {
          request: handler.request,
          response: handler.response,
          preferences: targetPreferences
        }
      }
    },
    {
      method: route.method,
      path: route.path,
      body: route.body?.toString(),
      headers: route.headers,
      arguments: argumentsValue,
      identity
    }
  );
};
