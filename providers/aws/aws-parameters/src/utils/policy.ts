import type { Arn } from '@ez4/aws-common';

import { createPolicyDocument, getAccountId, getRegion } from '@ez4/aws-identity';

export const buildParameterArn = (name: string, region: string, accountId: string) => {
  return `arn:aws:ssm:${region}:${accountId}:parameter/${name}` as Arn;
};

export const getPolicyDocument = async (prefixList: string[]) => {
  const [region, accountId] = await Promise.all([getRegion(), getAccountId()]);

  return createPolicyDocument([
    {
      permissions: ['ssm:GetParameter'],
      resourceIds: prefixList.map((prefix) => buildParameterArn(`${prefix}-*/*`, region, accountId))
    }
  ]);
};
