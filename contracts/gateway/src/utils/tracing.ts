import { getRandomUUID } from '@ez4/utils';

export const resolveTraceId = (traceId: string | undefined): string => {
  return traceId?.slice(0, 128) ?? getRandomUUID();
};
