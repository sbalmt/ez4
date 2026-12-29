# EZ4: AWS DynamoDB: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DynamoDBManagement",
      "Effect": "Allow",
      "Action": [
        "dynamodb:CreateTable",
        "dynamodb:DescribeTable",
        "dynamodb:UpdateTable",
        "dynamodb:DeleteTable",
        "dynamodb:TagResource",
        "dynamodb:UntagResource",
        "dynamodb:DescribeTimeToLive",
        "dynamodb:UpdateTimeToLive"
      ],
      "Resource": ["arn:aws:dynamodb:*:{account-id}:table/{prefix}-*"]
    },
    {
      "Sid": "DynamoDBMappingManagement",
      "Effect": "Allow",
      "Action": [
        "lambda:GetEventSourceMapping",
        "lambda:ListEventSourceMappings",
        "lambda:CreateEventSourceMapping",
        "lambda:UpdateEventSourceMapping",
        "lambda:DeleteEventSourceMapping"
      ],
      "Resource": ["*"]
    }
  ]
}
```

## Runtime permissions

Linked execution roles need permission for DynamoDB PartiQL CRUD operations:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["dynamodb:PartiQLInsert", "dynamodb:PartiQLSelect", "dynamodb:PartiQLUpdate", "dynamodb:PartiQLDelete"],
      "Resource": ["arn:aws:dynamodb:{region}:{account-id}:table/{prefix}-*"]
    }
  ]
}
```

When streams are enabled, add this grant for the execution role:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["dynamodb:GetRecords", "dynamodb:GetShardIterator", "dynamodb:DescribeStream", "dynamodb:ListStreams"],
      "Resource": ["arn:aws:dynamodb:{region}:{account-id}:table/{prefix}-*/stream/*"]
    }
  ]
}
```
