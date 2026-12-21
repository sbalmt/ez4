import { SSMClient } from '@aws-sdk/client-ssm';
import { getAwsClientOptions } from '@ez4/aws-common';

export const getSSMClient = () => {
  return new SSMClient(getAwsClientOptions());
};
