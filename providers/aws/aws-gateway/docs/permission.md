# EZ4: AWS Gateway: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "GatewayManagement",
      "Effect": "Allow",
      "Action": [
        "apigateway:Get",
        "apigateway:Post",
        "apigateway:Patch",
        "apigateway:Delete",
        "apigateway:TagResource",
        "apigateway:UntagResource"
      ],
      "Resource": [
        "arn:aws:apigateway:*::/apis",
        "arn:aws:apigateway:*::/apis/*",
        "arn:aws:apigateway:*::/tags/*",
        "arn:aws:apigateway:*::*"
      ]
    },
    {
      "Sid": "GatewayAccessLog",
      "Effect": "Allow",
      "Action": [
        "logs:CreateLogDelivery",
        "logs:UpdateLogDelivery",
        "logs:DeleteLogDelivery",
        "logs:ListLogDeliveries",
        "logs:GetLogDelivery"
      ],
      "Resource": ["*"]
    }
  ]
}
```

## Runtime permissions

Linked execution roles need permission to manage WebSocket connections:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["execute-api:ManageConnections"],
      "Resource": [
        "arn:aws:execute-api:{region}:{account-id}:{api-id}/*/POST/@connections/*",
        "arn:aws:execute-api:{region}:{account-id}:{api-id}/*/DELETE/@connections/*"
      ]
    }
  ]
}
```

Gateway authorizers return an identity policy that allows or denies invocation of routes:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["execute-api:Invoke"],
      "Resource": "arn:aws:execute-api:{region}:{account-id}:{api-id}/{stage-name}/*"
    }
  ]
}
```
