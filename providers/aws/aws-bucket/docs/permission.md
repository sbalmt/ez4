# EZ4: AWS Bucket: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "StorageManagement",
      "Effect": "Allow",
      "Action": [
        "s3:CreateBucket",
        "s3:DeleteBucket",
        "s3:PutObject",
        "s3:ListBucket",
        "s3:DeleteObject",
        "s3:PutBucketCORS",
        "s3:DeleteBucketCORS",
        "s3:PutLifecycleConfiguration",
        "s3:DeleteLifecycleConfiguration",
        "s3:PutBucketNotification",
        "s3:PutBucketPolicy",
        "s3:DeleteBucketPolicy",
        "s3:PutBucketTagging",
        "s3:PutObjectTagging"
      ],
      "Resource": ["arn:aws:s3:::{prefix}-*", "arn:aws:s3:::{prefix}-*/*"]
    }
  ]
}
```

## Runtime permissions

Linked execution roles need permission to access bucket objects:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["s3:ListBucket"],
      "Resource": ["arn:aws:s3:::{prefix}-*"]
    },
    {
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
      "Resource": ["arn:aws:s3:::{prefix}-*/*"]
    }
  ]
}
```

EZ4 also adds a deny statement to linked bucket resource policies so objects cannot be accessed over insecure transport:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyInsecureTransport",
      "Effect": "Deny",
      "Action": "s3:*",
      "Resource": [
        "arn:aws:s3:::{bucket-name}",
        "arn:aws:s3:::{bucket-name}/*"
      ],
      "Condition": {
        "Bool": {
          "aws:SecureTransport": "false"
        }
      }
    }
  ]
}
```
