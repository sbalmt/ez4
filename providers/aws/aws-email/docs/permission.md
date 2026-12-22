# EZ4: AWS Email: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "EmailManagement",
      "Effect": "Allow",
      "Action": ["ses:GetEmailIdentity", "ses:CreateEmailIdentity", "ses:DeleteEmailIdentity", "ses:TagResource", "ses:UntagResource"],
      "Resource": ["arn:aws:ses:*:{account-id}:identity/{sender-domain}"]
    }
  ]
}
```

## Runtime permissions

Linked execution roles need permission to send email:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["ses:SendEmail"],
      "Resource": ["*"]
    }
  ]
}
```
