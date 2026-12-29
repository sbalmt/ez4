import { TypeError } from '@ez4/common/library';

export class InvalidMcpErrorsTypeError extends TypeError {
  constructor(fileName?: string) {
    super('Invalid MCP errors type, expected a tuple.', fileName);
  }
}
