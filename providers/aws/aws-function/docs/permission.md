# EZ4: AWS Function: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "LambdaManagement",
      "Effect": "Allow",
      "Action": [
        "lambda:GetFunction",
        "lambda:CreateFunction",
        "lambda:DeleteFunction",
        "lambda:UpdateFunctionCode",
        "lambda:GetFunctionConfiguration",
        "lambda:UpdateFunctionConfiguration",
        "lambda:ListVersionsByFunction",
        "lambda:CreateAlias",
        "lambda:UpdateAlias",
        "lambda:PublishVersion",
        "lambda:AddPermission",
        "lambda:RemovePermission",
        "lambda:TagResource",
        "lambda:UntagResource"
      ],
      "Resource": ["arn:aws:lambda:*:{account-id}:function:{prefix}-*"]
    },
    {
      "Sid": "AuthorizeLambdaServices",
      "Effect": "Allow",
      "Action": ["iam:PassRole"],
      "Resource": ["arn:aws:iam::{account-id}:role/{prefix}-*"],
      "Condition": {
        "StringLike": {
          "iam:PassedToService": ["lambda.amazonaws.com"]
        }
      }
    }
  ]
}
```

## Runtime permissions

Lambda execution roles created by EZ4 need permission to write logs and, for VPC functions, manage network interfaces:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["logs:CreateLogStream", "logs:PutLogEvents"],
      "Resource": ["arn:aws:logs:{region}:{account-id}:log-group:{prefix}-*:*"]
    },
    {
      "Effect": "Allow",
      "Action": ["ec2:CreateNetworkInterface", "ec2:DescribeNetworkInterfaces", "ec2:DeleteNetworkInterface"],
      "Resource": ["*"]
    }
  ]
}
```

EZ4 also adds Lambda resource-policy statements for AWS service invocations:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": ["s3.amazonaws.com", "sns.amazonaws.com", "apigateway.amazonaws.com"]
      },
      "Action": ["lambda:InvokeFunction"],
      "Resource": "arn:aws:lambda:{region}:{account-id}:function:{prefix}-*",
      "Condition": {
        "ArnLike": {
          "AWS:SourceArn": "{linked-resource-arn}"
        }
      }
    }
  ]
}
```
