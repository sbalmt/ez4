import type { AnyObject } from '@ez4/utils';
import type { McpResponse } from '../../metadata/mcp/types';
import type { McpToolResult } from '../../types/mcp/result';
import type { Http } from '../../services/http/contract';

import { createTransformContext, transform } from '@ez4/transform';

/**
 * Resolve an MCP tool handler response into a client result.
 *
 * @param metadata Tool response metadata.
 * @param response Tool handler response.
 * @param preferences Tool preferences.
 * @returns Returns the resolved MCP tool result.
 */
export const resolveMcpToolResponse = (
  metadata: McpResponse,
  response: Http.McpResponse,
  preferences?: Http.Preferences
): McpToolResult => {
  const outputStyle = preferences?.namingStyle;

  const { content: responseContent = [], output } = response;
  const { schema } = metadata;

  const content = responseContent.map(({ text }) => ({
    type: 'text' as const,
    text
  }));

  if (schema && output) {
    const context = createTransformContext({
      convert: false,
      outputStyle
    });

    const structuredContent = transform(output, schema, context) as AnyObject;

    return {
      content,
      structuredContent
    };
  }

  return {
    content
  };
};
