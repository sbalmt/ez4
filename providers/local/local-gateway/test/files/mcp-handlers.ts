import type { AnyObject } from '@ez4/utils';

import { HttpNotFoundError, McpInvalidParamsError, McpToolError } from '@ez4/gateway';

export class CustomError extends Error {}

/**
 * Authorizer to test MCP identity resolution.
 */
export const mcpAuthorizer = ({ headers }: AnyObject) => {
  return {
    permissions: ['mcp:tools', 'mcp:identity'],
    identity: {
      user: headers.authorization
    }
  };
};

/**
 * Authorizer to test HTTP errors from MCP authorization.
 */
export const mcpHttpErrorAuthorizer = () => {
  throw new HttpNotFoundError('MCP authorizer resource not found.', {
    resource: 'mcp-authorizer'
  });
};

/**
 * Handler to test mcp tool requests and responses.
 */
export const mcpEcho = ({ arguments: input }: AnyObject) => {
  return {
    content: [
      {
        text: input.message
      }
    ],
    output: {
      message: input.message
    }
  };
};

/**
 * Handler to test mcp tool execution errors.
 */
export const mcpError = () => {
  throw new McpToolError('MCP tool failed.', {
    reason: 'test'
  });
};

/**
 * Handler to test mcp protocol errors.
 */
export const mcpProtocolError = () => {
  throw new McpInvalidParamsError('Invalid MCP arguments.', {
    tool: 'protocol'
  });
};

/**
 * Handler to test custom MCP tool execution errors.
 */
export const mcpCustomError = () => {
  throw new CustomError('Mapped MCP failure.');
};

/**
 * Handler to test HTTP errors from MCP tools.
 */
export const mcpHttpError = () => {
  throw new HttpNotFoundError('MCP resource not found.', {
    resource: 'test'
  });
};

/**
 * Handler to test unexpected MCP tool errors.
 */
export const mcpUnexpectedError = () => {
  throw new Error('Sensitive internal failure.');
};

/**
 * Handler to test unexpected MCP values.
 */
export const mcpNonError = () => {
  throw 'Sensitive non-error failure.';
};

/**
 * Handler to test structured-only MCP responses.
 */
export const mcpStructured = () => {
  return {
    output: {
      message: 'structured'
    }
  };
};

/**
 * Handler to test MCP authorizer identities.
 */
export const mcpIdentity = ({ arguments: input, identity }: AnyObject) => {
  return {
    content: [
      {
        text: `${identity.user}:${input.message}`
      }
    ],
    output: {
      message: `${identity.user}:${input.message}`
    }
  };
};
