# EZ4: AWS Scheduler: Permissions

## Deployment permissions

Ensure the user performing deployments has the permissions below:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "ScheduleManagement",
      "Effect": "Allow",
      "Action": [
        "scheduler:CreateSchedule",
        "scheduler:UpdateSchedule",
        "scheduler:DeleteSchedule",
        "scheduler:GetSchedule",
        "scheduler:GetScheduleGroup",
        "scheduler:CreateScheduleGroup",
        "scheduler:DeleteScheduleGroup",
        "scheduler:TagResource",
        "scheduler:UntagResource"
      ],
      "Resource": [
        "arn:aws:scheduler:{region}:{account-id}:schedule/*/{prefix}-*",
        "arn:aws:scheduler:{region}:{account-id}:schedule/{prefix}-*/*",
        "arn:aws:scheduler:{region}:{account-id}:schedule-group/{prefix}-*",
        "arn:aws:scheduler:{region}:{account-id}:schedule-group/{prefix}-*/*"
      ]
    },
    {
      "Sid": "AuthorizeSchedulerServices",
      "Effect": "Allow",
      "Action": ["iam:PassRole"],
      "Resource": ["arn:aws:iam::{account-id}:role/{prefix}-*"],
      "Condition": {
        "StringLike": {
          "iam:PassedToService": ["scheduler.amazonaws.com"]
        }
      }
    }
  ]
}
```

## Runtime permissions

Linked execution roles need permission to invoke target functions and manage schedules:

```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": ["lambda:InvokeFunction"],
      "Resource": ["arn:aws:lambda:{region}:{account-id}:function:{prefix}-*"]
    },
    {
      "Effect": "Allow",
      "Action": ["scheduler:GetSchedule", "scheduler:CreateSchedule", "scheduler:UpdateSchedule", "scheduler:DeleteSchedule"],
      "Resource": ["arn:aws:scheduler:{region}:{account-id}:schedule/*/{prefix}-*"]
    },
    {
      "Effect": "Allow",
      "Action": ["iam:PassRole"],
      "Resource": ["arn:aws:iam::{account-id}:role/{prefix}-*"]
    }
  ]
}
```
