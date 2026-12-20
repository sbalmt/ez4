import { createPolicyDocument } from '@ez4/aws-identity';

export const getPolicyDocument = () => {
  return createPolicyDocument([
    {
      permissions: ['ses:SendEmail'],
      resourceIds: ['*']
    }
  ]);
};
