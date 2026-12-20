# EZ4: AWS Parameters: Permissions

The deployment identity needs permission to manage parameters:

```json
{
  "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": [
      "ssm:PutParameter",
      "ssm:DeleteParameter",
      "ssm:AddTagsToResource",
      "ssm:RemoveTagsFromResource"
    ],
    "Resource": "arn:aws:ssm:*:{account-id}:parameter/{prefix}-*/*"
  }]
}
```

The provider grants linked execution roles `ssm:GetParameter` for project parameters. Secure parameters use the default AWS managed SSM KMS key; AWS KMS permissions and key policies must permit encryption and decryption.
