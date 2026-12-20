import { getAccountId, getRegion, createPolicyDocument } from '@ez4/aws-identity';
import { buildQueueArn } from './arn';

export const getPolicyDocument = async (prefixList: string[]) => {
  const [region, accountId] = await Promise.all([getRegion(), getAccountId()]);

  return createPolicyDocument([
    {
      permissions: ['sqs:SendMessage', 'sqs:ReceiveMessage', 'sqs:GetQueueAttributes', 'sqs:ChangeMessageVisibility', 'sqs:DeleteMessage'],
      resourceIds: prefixList.map((prefix) => buildQueueArn(region, accountId, `${prefix}-*`))
    }
  ]);
};
