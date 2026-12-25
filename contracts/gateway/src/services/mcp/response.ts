import type { WebJsonBody } from '../body';

/**
 * MCP tool response returned by a tool handler.
 */
export interface McpResponse {
  /**
   * Unstructured content returned to the MCP client.
   *
   * - Text is always available for display and model consumption.
   * - Multiple content blocks can be returned.
   */
  readonly content: McpTextContent[];

  /**
   * Optional machine-readable tool result.
   *
   * - Converted into the tool output schema.
   * - Returned separately from unstructured content.
   * - Should mirror the useful result in text content for compatibility.
   */
  readonly structuredContent?: WebJsonBody & object;
}

/**
 * MCP text content block.
 */
export type McpTextContent = {
  /**
   * MCP content discriminator.
   */
  readonly type: 'text';

  /**
   * Human- and model-readable text.
   */
  readonly text: string;
};
