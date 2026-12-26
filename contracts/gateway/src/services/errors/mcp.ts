import type { ServiceErrorContext } from '@ez4/runtime';

import { ServiceError } from '@ez4/runtime';

/**
 * Default MCP JSON-RPC error.
 */
export class McpError extends ServiceError {
  constructor(
    public code: number,
    message: string,
    context?: ServiceErrorContext
  ) {
    super(message, context);
  }
}

/**
 * MCP tool execution error.
 */
export class McpToolError extends ServiceError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(message || 'Tool execution failed', context);
  }
}

/**
 * MCP parse error.
 */
export class McpParseError extends McpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(-32700, message || 'Parse error', context);
  }
}

/**
 * MCP invalid request error.
 */
export class McpInvalidRequestError extends McpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(-32600, message || 'Invalid Request', context);
  }
}

/**
 * MCP method not found error.
 */
export class McpMethodNotFoundError extends McpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(-32601, message || 'Method not found', context);
  }
}

/**
 * MCP invalid params error.
 */
export class McpInvalidParamsError extends McpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(-32602, message || 'Invalid params', context);
  }
}

/**
 * MCP internal error.
 */
export class McpInternalError extends McpError {
  constructor(message?: string, context?: ServiceErrorContext) {
    super(-32603, message || 'Internal error', context);
  }
}
