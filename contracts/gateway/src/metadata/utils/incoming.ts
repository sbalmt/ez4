import type { HttpIncoming } from '../../services/http/incoming';
import type { WsIncoming } from '../../services/ws/incoming';

type IncomingProperties = keyof (HttpIncoming<{}> & WsIncoming<{}>);

export const isIncomingProperty = (propertyName: string) => {
  return INCOMING_PROPERTIES.has(propertyName as IncomingProperties);
};

const INCOMING_PROPERTIES = new Set<IncomingProperties>([
  'requestId',
  'connectionId',
  'traceId',
  'encoded',
  'timestamp',
  'method',
  'path',
  'data'
]);
