# EZ4: AWS Queue: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "QueueManagement",
      "Effect": "Allow",
      "Action": [
        "sqs:GetQueueUrl",
        "sqs:CreateQueue",
        "sqs:GetQueueAttributes",
        "sqs:SetQueueAttributes",
        "sqs:DeleteQueue",
        "sqs:TagQueue",
        "sqs:UntagQueue"
      ],
      "Resource": ["arn:aws:sqs:*:{account-id}:{prefix}-*"]
    },
    {
      "Sid": "QueueMappingManagement",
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

Linked execution roles need permission to send, receive, and manage queue messages:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["sqs:SendMessage", "sqs:ReceiveMessage", "sqs:GetQueueAttributes", "sqs:ChangeMessageVisibility", "sqs:DeleteMessage"],
      "Resource": ["arn:aws:sqs:{region}:{account-id}:{prefix}-*"]
    }
  ]
}
```

For linked AWS service subscriptions, EZ4 also adds a queue resource policy:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "{service-principal}"
      },
      "Action": ["sqs:SendMessage"],
      "Resource": ["arn:aws:sqs:{region}:{account-id}:{prefix}-*"],
      "Condition": {
        "StringEquals": {
          "AWS:SourceArn": "{source-resource-arn}"
        }
      }
    }
  ]
}
```
