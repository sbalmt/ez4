import type { Arn } from '@ez4/aws-common';
import type { EntryState, StepContext } from '@ez4/state';
import type { CreateRequest, ImportOrCreateResponse } from './client';

export const MappingServiceName = 'AWS:Lambda/Mapping';

export const MappingServiceType = 'aws:lambda.mapping';

export type GetMappingSourceArn = (context: StepContext) => Promise<Arn> | Arn;
export type CanDeleteMappingSource = (context: StepContext) => Promise<boolean> | boolean;

export type MappingParameters = Omit<CreateRequest, 'functionName' | 'sourceArn'> & {
  getSourceArn: GetMappingSourceArn;
  canDeleteSource?: CanDeleteMappingSource;
  fromService: string;
};

export type MappingResult = ImportOrCreateResponse & {
  functionName: string;
  sourceArn: Arn;
};

export type MappingState = EntryState & {
  type: typeof MappingServiceType;
  parameters: MappingParameters;
  result?: MappingResult;
};

export const enum MappingService {
  DynamoDB = 'dynamodb',
  Queue = 'sqs'
}
