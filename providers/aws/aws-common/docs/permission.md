# EZ4: AWS Common: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "StateManagement",
      "Effect": "Allow",
      "Action": ["s3:CreateBucket"],
      "Resource": ["arn:aws:s3:::ez4-*"]
    },
    {
      "Sid": "StateObjectManagement",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": ["arn:aws:s3:::ez4-*/*"]
    },
    {
      "Sid": "LockManagement",
      "Effect": "Allow",
      "Action": ["dynamodb:CreateTable", "dynamodb:DescribeTable", "dynamodb:PutItem", "dynamodb:DeleteItem"],
      "Resource": ["arn:aws:dynamodb:*:{account-id}:table/ez4-*"]
    }
  ]
}
```
