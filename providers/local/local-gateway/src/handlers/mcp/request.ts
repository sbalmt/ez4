import type { EmulateServiceContext, EmulatorResponse, ServeOptions } from '@ez4/project/library';
import type { HttpService, McpTool } from '@ez4/gateway/library';
import type { JsonRpcRequest } from '@ez4/gateway/utils';
import type { Http, McpToolResult } from '@ez4/gateway';
import type { MatchingMcpRoute } from '../../utils/route';

import { isJsonRpcRequest } from '@ez4/gateway/utils';
import { isAnyNumber, isAnyObject } from '@ez4/utils';
import { getJsonSchema } from '@ez4/jsonschema';
import { Runtime } from '@ez4/runtime';

import {
  McpError,
  McpInternalError,
  McpInvalidParamsError,
  McpInvalidRequestError,
  McpMethodNotFoundError,
  McpParseError,
  McpToolError,
  McpProtocol
} from '@ez4/gateway';

import { getMcpToolCallParameters } from '../../utils/mcp/parameters';
import { getMcpEmptyResponse, getMcpErrorResponse, getMcpSuccessResponse } from '../../utils/mcp/response';
import { parseJsonMessage } from '../../utils/parse';
import { invokeGatewayModule } from '../module';

type McpToolInvoker = (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute,
  tool: McpTool,
  argumentsValue: unknown,
  identity?: Http.Identity
) => Promise<McpToolResult>;

export const processMcpRequest = async (
  service: HttpService,
  options: ServeOptions,
  context: EmulateServiceContext,
  route: MatchingMcpRoute,
  identity?: Http.Identity
): Promise<EmulatorResponse> => {
  const message = parseJsonMessage(route.body);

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
    const result = await processMcpMethod(service, options, context, route, message, identity);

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
  identity: Http.Identity | undefined
) => {
  switch (message.method) {
    default: {
      throw new McpMethodNotFoundError();
    }

    case 'initialize': {
      return processInitialize(service);
    }

    case 'tools/list': {
      return processToolList(route);
    }

    case 'tools/call': {
      return processToolCall(service, options, context, route, message.params, identity);
    }

    case 'ping': {
      return {};
    }
  }
};

const processInitialize = (service: HttpService) => {
  return {
    protocolVersion: McpProtocol.Version,
    instructions: service.summary,
    serverInfo: {
      title: service.displayName,
      description: service.description,
      name: service.displayName ?? service.name,
      version: Runtime.getProjectVersion()
    },
    capabilities: {
      tools: {}
    }
  };
};

const processToolList = (route: MatchingMcpRoute) => {
  const schemaOptions = {
    namingStyle: route.preferences?.namingStyle
  };

  return {
    tools: route.tools.map(({ name, handler }) => {
      return {
        title: handler.summary,
        name: name ?? handler.name,
        description: handler.description,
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
  identity: Http.Identity | undefined
) => {
  const { name, arguments: argumentsValue } = await getMcpToolCallParameters(params);

  const tool = route.tools.find(({ name: toolName, handler }) => (toolName ?? handler.name) === name);

  if (!tool) {
    throw new McpInvalidParamsError(`Unknown tool: ${name}`);
  }

  try {
    return await invokeMcpTool(service, options, context, route, tool, argumentsValue, identity);
  } catch (error) {
    if (error instanceof McpError) {
      throw error;
    }

    if (isAnyObject(error) && isAnyNumber(error.code) && error.code <= -32000 && error.code >= -32768) {
      throw Object.assign(new McpError(error.code, error.message), error);
    }

    const toolError = error instanceof McpToolError || (isAnyObject(error) && error.name === 'McpToolError') ? error : undefined;

    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: toolError?.message ?? 'Tool execution failed.'
        }
      ]
    };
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
      arguments: argumentsValue,
      headers: route.headers,
      identity
    }
  );
};
