import type { APIGatewayProxyEventV2WithLambdaAuthorizer, APIGatewayProxyResultV2, Context } from 'aws-lambda';
import type { Http } from '@ez4/gateway';
import type { JsonRpcId, JsonRpcRequest, McpServerInfo, McpToolDefinition } from '@ez4/gateway/utils';
import type { ValidationCustomContext } from '@ez4/validator';
import type { HttpPreferences } from '@ez4/gateway/library';
import type { AnyObject } from '@ez4/utils';

import { Runtime, ServiceError, ServiceEventType } from '@ez4/runtime';
import { getJsonSchema } from '@ez4/jsonschema';

import {
  HttpError,
  McpError,
  McpInvalidParamsError,
  McpInvalidRequestError,
  McpMethodNotFoundError,
  McpParseError,
  McpToolError,
  McpProtocol
} from '@ez4/gateway';

import {
  getRpcErrorResponse,
  getRpcSuccessResponse,
  isJsonRpcRequest,
  resolveIdentity,
  resolveMcpToolArguments,
  resolveMcpToolCallParameters,
  resolveMcpToolResponse,
  resolveTraceId,
  resolveValidation,
  assertRequiredPermissions,
  hasRequiredPermissions,
  parseJsonRpcRequestBody,
  getMappedMcpError,
  getJsonError
} from '@ez4/gateway/utils';

type RequestEvent = APIGatewayProxyEventV2WithLambdaAuthorizer<any>;
type ResponseEvent = APIGatewayProxyResultV2;

type McpToolHandler = (request: Http.McpRequest, context: object) => Promise<Http.McpResponse>;

declare const __EZ4_MCP_INFO: McpServerInfo;
declare const __EZ4_MCP_TOOLS: McpToolDefinition[];
declare const __EZ4_HANDLERS: McpToolHandler[];
declare const __EZ4_PERMISSIONS: string[] | undefined;
declare const __EZ4_PREFERENCES: HttpPreferences | undefined;
declare const __EZ4_ERRORS_MAP: string[] | undefined;
declare const __EZ4_CONTEXT: object;

declare function dispatch(event: AnyObject, context: object): Promise<void>;

/**
 * Entrypoint to handle MCP requests over API Gateway.
 */
export async function mcpRequestEntrypoint(event: RequestEvent, context: Context): Promise<ResponseEvent> {
  Runtime.initialize(context.invokedFunctionArn);

  const traceId = resolveTraceId(event.headers['x-trace-id'] ?? event.requestContext?.authorizer?.lambda?.traceId);

  Runtime.setTraceId(traceId);

  const message = parseJsonRpcRequestBody(getRequestBody(event));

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
    const result = await processMcpMethod(event, context, message, traceId);

    return getSuccessResponse(message.id, result);
  } catch (error) {
    if (error instanceof HttpError) {
      return getHttpErrorResponse(error);
    }

    if (error instanceof McpError) {
      return getMcpErrorResponse(message.id, error);
    }

    if (error instanceof McpToolError) {
      return getErrorResponse(message.id, error);
    }

    if (error instanceof Error) {
      return getMappedErrorResponse(message.id, error);
    }

    return getErrorResponse(message.id);
  }
}

const processMcpMethod = async (event: RequestEvent, context: Context, message: JsonRpcRequest, traceId?: string) => {
  const permissions = getPermissionSet(event);

  assertRequiredPermissions(permissions, __EZ4_PERMISSIONS);

  switch (message.method) {
    default: {
      throw new McpMethodNotFoundError();
    }

    case 'initialize': {
      return {
        protocolVersion: McpProtocol.Version,
        instructions: __EZ4_MCP_INFO.instructions,
        serverInfo: {
          name: __EZ4_MCP_INFO.name,
          title: __EZ4_MCP_INFO.title,
          description: __EZ4_MCP_INFO.description,
          version: Runtime.getReleaseVersion()
        },
        capabilities: {
          tools: {}
        }
      };
    }

    case 'tools/list': {
      const schemaOptions = {
        namingStyle: __EZ4_PREFERENCES?.namingStyle
      };

      return {
        tools: __EZ4_MCP_TOOLS
          .filter((tool) => hasRequiredPermissions(permissions, tool.permissions))
          .map(({ name, title, description, arguments: argumentsSchema, output }) => {
            return {
              title,
              name,
              description,
              inputSchema: getJsonSchema(argumentsSchema, schemaOptions),
              outputSchema: output && getJsonSchema(output, schemaOptions)
            };
          })
      };
    }

    case 'tools/call': {
      const { name, arguments: argumentsValue } = await resolveMcpToolCallParameters(message.params);

      const toolIndex = __EZ4_MCP_TOOLS.findIndex((tool) => tool.name === name);

      if (toolIndex < 0 || !hasRequiredPermissions(permissions, __EZ4_MCP_TOOLS[toolIndex].permissions)) {
        throw new McpInvalidParamsError(`Unknown tool: ${name}`);
      }

      return invokeMcpTool(event, context, toolIndex, argumentsValue, traceId);
    }

    case 'ping': {
      return {};
    }
  }
};

const invokeMcpTool = async (
  event: RequestEvent,
  context: Context,
  toolIndex: number,
  argumentsValue: AnyObject | undefined,
  traceId?: string
) => {
  const { requestContext } = event;

  const tool = __EZ4_MCP_TOOLS[toolIndex];
  const handler = __EZ4_HANDLERS[toolIndex];

  const request: Http.Incoming<Http.McpRequest> = {
    requestId: context.awsRequestId,
    timestamp: new Date(requestContext.timeEpoch),
    method: requestContext.http.method,
    path: requestContext.http.path,
    encoded: event.isBase64Encoded,
    data: event.body,
    traceId
  };

  const milliseconds = Math.max(0, context.getRemainingTimeInMillis() - 1000);
  const timeoutEvent = setTimeout(() => onTimeout(request, milliseconds), milliseconds);

  try {
    await onBegin(request);

    Object.assign(request, await getIncomingRequest(event, tool, argumentsValue));

    await onReady(request);

    const response = await handler(request, __EZ4_CONTEXT);

    await onDone(request);

    return resolveMcpToolResponse(
      {
        schema: tool.output
      },
      response,
      __EZ4_PREFERENCES
    );
  } catch (error) {
    await onError(error, request);

    throw error;
  } finally {
    clearTimeout(timeoutEvent);

    await onEnd(request);
  }
};

const getIncomingRequest = async (event: RequestEvent, tool: McpToolDefinition, argumentsValue: AnyObject | undefined) => {
  return {
    identity: await getIncomingIdentity(event, tool),
    arguments: await resolveMcpToolArguments(argumentsValue, tool.arguments, __EZ4_PREFERENCES, onCustomValidation)
  };
};

const getIncomingIdentity = async (event: RequestEvent, tool: McpToolDefinition) => {
  if (!tool.identity) {
    return undefined;
  }

  const { requestContext } = event;

  try {
    const identity = requestContext?.authorizer?.lambda?.identity;

    return await resolveIdentity(JSON.parse(identity ?? '{}'), tool.identity, onCustomValidation);
  } catch (error) {
    if (error instanceof ServiceError) {
      throw new McpInvalidParamsError(error.message, error.context);
    }

    if (error instanceof Error) {
      throw new McpInvalidParamsError(error.message);
    }

    throw error;
  }
};

const getRequestBody = (event: RequestEvent) => {
  if (event.isBase64Encoded) {
    return Buffer.from(event.body ?? '', 'base64').toString('utf-8');
  }

  return event.body;
};

const getMcpEmptyResponse = (): ResponseEvent => {
  const traceId = Runtime.getTraceId();

  return {
    statusCode: 202,
    headers: {
      ['mcp-protocol-version']: McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    }
  };
};

const getMcpErrorResponse = (id: JsonRpcId | undefined, error: McpError): ResponseEvent => {
  const traceId = Runtime.getTraceId();

  return {
    statusCode: 200,
    headers: {
      ['content-type']: 'application/json',
      ['mcp-protocol-version']: McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    },
    body: JSON.stringify(
      getRpcErrorResponse(id, {
        code: error.code,
        message: error.message,
        data: error.context
      })
    )
  };
};

const getHttpErrorResponse = (error: HttpError) => {
  const response = getJsonError(error);
  const traceId = Runtime.getTraceId();

  return {
    statusCode: response.status,
    body: JSON.stringify(response.body),
    headers: {
      ['content-type']: 'application/json',
      ...(traceId && {
        ['x-trace-id']: traceId
      })
    }
  };
};

const getSuccessResponse = (id: JsonRpcId | undefined, result: unknown): ResponseEvent => {
  const response = getRpcSuccessResponse(id, result);
  const traceId = Runtime.getTraceId();

  return {
    statusCode: 200,
    body: JSON.stringify(response),
    headers: {
      ['content-type']: 'application/json',
      ['mcp-protocol-version']: McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    }
  };
};

const getErrorResponse = (id: JsonRpcId | undefined, error?: Error) => {
  const traceId = Runtime.getTraceId();

  return {
    statusCode: 200,
    headers: {
      ['content-type']: 'application/json',
      ['mcp-protocol-version']: McpProtocol.Version,
      ...(traceId && {
        'x-trace-id': traceId
      })
    },
    body: JSON.stringify(
      getRpcSuccessResponse(id, {
        isError: true,
        content: [
          {
            type: 'text' as const,
            text: error?.message ?? 'Tool execution failed.'
          }
        ]
      })
    )
  };
};

const getMappedErrorResponse = (id: JsonRpcId | undefined, error: Error) => {
  if (__EZ4_ERRORS_MAP) {
    const mcpError = getMappedMcpError(error, __EZ4_ERRORS_MAP);

    if (mcpError) {
      return getErrorResponse(id, mcpError);
    }
  }

  return getErrorResponse(id);
};

const getPermissionSet = (event: RequestEvent) => {
  const permissions = event.requestContext?.authorizer?.lambda?.permissions;

  return permissions ? JSON.parse(permissions) : undefined;
};

const onCustomValidation = (value: unknown, context: ValidationCustomContext) => {
  return resolveValidation(value, __EZ4_CONTEXT, context.type);
};

const onBegin = (request: Partial<Http.Incoming<Http.McpRequest>>) => {
  return dispatch(
    {
      type: ServiceEventType.Begin,
      request
    },
    __EZ4_CONTEXT
  );
};

const onReady = (request: Partial<Http.Incoming<Http.McpRequest>>) => {
  return dispatch(
    {
      type: ServiceEventType.Ready,
      request
    },
    __EZ4_CONTEXT
  );
};

const onDone = (request: Partial<Http.Incoming<Http.McpRequest>>) => {
  return dispatch(
    {
      type: ServiceEventType.Done,
      request
    },
    __EZ4_CONTEXT
  );
};

const onTimeout = (request: Partial<Http.Incoming<Http.McpRequest>>, timeoutAfter: number) => {
  console.warn({ traceId: Runtime.getTraceId(), timeoutAfter });

  return dispatch(
    {
      type: ServiceEventType.Timeout,
      request
    },
    __EZ4_CONTEXT
  );
};

const onError = (error: unknown, request: Partial<Http.Incoming<Http.McpRequest>>) => {
  console.error({ traceId: Runtime.getTraceId(), error });

  return dispatch(
    {
      type: ServiceEventType.Error,
      request,
      error
    },
    __EZ4_CONTEXT
  );
};

const onEnd = (request: Partial<Http.Incoming<Http.McpRequest>>) => {
  return dispatch(
    {
      type: ServiceEventType.End,
      request
    },
    __EZ4_CONTEXT
  );
};
