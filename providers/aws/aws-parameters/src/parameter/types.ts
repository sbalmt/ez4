import type { EntryState } from '@ez4/state';
import type { CreateRequest, CreateResponse } from './client';

export const ParameterServiceName = 'AWS:SSM/Parameter';
export const ParameterServiceType = 'aws:ssm.parameter';

export type ParameterParameters = Omit<CreateRequest, 'value'> & {
  getParameterValue: () => string;
  allowDeletion?: boolean;
  ttl?: number;
};

export type ParameterResult = CreateResponse & {
  valueHash: string;
};

export type ParameterState = EntryState & {
  type: typeof ParameterServiceType;
  parameters: ParameterParameters;
  result?: ParameterResult;
};
