import type { RoleDocument } from '@ez4/aws-identity';

export const withSecureTransport = (role: RoleDocument, bucketName: string): RoleDocument => {
  return {
    ...role,
    Statement: [
      ...role.Statement,
      {
        Sid: 'DenyInsecureTransport',
        Effect: 'Deny',
        Action: 's3:*',
        Resource: [`arn:aws:s3:::${bucketName}`, `arn:aws:s3:::${bucketName}/*`],
        Condition: {
          Bool: {
            'aws:SecureTransport': 'false'
          }
        }
      }
    ]
  };
};
