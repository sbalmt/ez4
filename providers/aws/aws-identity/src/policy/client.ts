import type { Arn, OperationLogLine, ResourceTags } from '@ez4/aws-common';
import type { PolicyDocument } from '../types/policy';

import {
  GetPolicyCommand,
  CreatePolicyCommand,
  DeletePolicyCommand,
  ListPolicyVersionsCommand,
  CreatePolicyVersionCommand,
  DeletePolicyVersionCommand,
  TagPolicyCommand,
  UntagPolicyCommand,
  NoSuchEntityException
} from '@aws-sdk/client-iam';

import { getTagList } from '@ez4/aws-common';
import { Tasks } from '@ez4/utils';

import { getPolicyArn } from '../utils/policy';
import { getIAMClient } from '../utils/deploy';

export type CreateRequest = {
  policyName: string;
  policyDocument: PolicyDocument;
  tags?: ResourceTags;
};

export type ImportOrCreateResponse = {
  policyArn: Arn;
};

export const importPolicy = async (logger: OperationLogLine, policyName: string): Promise<ImportOrCreateResponse | undefined> => {
  logger.update(`Importing IAM policy`);

  const policyArn = await getPolicyArn(policyName);

  try {
    await getIAMClient().send(
      new GetPolicyCommand({
        PolicyArn: policyArn
      })
    );

    return {
      policyArn
    };
  } catch (error) {
    if (!(error instanceof NoSuchEntityException)) {
      throw error;
    }

    return undefined;
  }
};

export const createPolicy = async (logger: OperationLogLine, request: CreateRequest): Promise<ImportOrCreateResponse> => {
  logger.update(`Creating IAM policy`);

  const { policyName, policyDocument } = request;

  const response = await getIAMClient().send(
    new CreatePolicyCommand({
      PolicyName: policyName,
      PolicyDocument: JSON.stringify(policyDocument),
      Tags: getTagList({
        ...request.tags,
        ManagedBy: 'EZ4'
      })
    })
  );

  const policy = response.Policy!;

  return {
    policyArn: policy.Arn as Arn
  };
};

export const tagPolicy = async (logger: OperationLogLine, policyArn: Arn, tags: ResourceTags) => {
  logger.update(`Tag IAM policy`);

  await getIAMClient().send(
    new TagPolicyCommand({
      PolicyArn: policyArn,
      Tags: getTagList({
        ...tags,
        ManagedBy: 'EZ4'
      })
    })
  );
};

export const untagPolicy = async (logger: OperationLogLine, policyArn: Arn, tagKeys: string[]) => {
  logger.update(`Untag IAM policy`);

  await getIAMClient().send(
    new UntagPolicyCommand({
      PolicyArn: policyArn,
      TagKeys: tagKeys
    })
  );
};

export const createPolicyVersion = async (logger: OperationLogLine, policyArn: Arn, document: PolicyDocument) => {
  logger.update(`Creating policy version`);

  await getIAMClient().send(
    new CreatePolicyVersionCommand({
      PolicyArn: policyArn,
      PolicyDocument: JSON.stringify(document),
      SetAsDefault: true
    })
  );
};

export const cleanupPolicyVersions = async (logger: OperationLogLine, policyArn: Arn) => {
  logger.update(`Cleaning up policy versions`);

  const client = getIAMClient();

  try {
    const response = await client.send(
      new ListPolicyVersionsCommand({
        PolicyArn: policyArn,
        MaxItems: 25
      })
    );

    const cleanupTasks = response.Versions?.map(({ VersionId, IsDefaultVersion }) => async () => {
      if (VersionId && !IsDefaultVersion) {
        await client.send(
          new DeletePolicyVersionCommand({
            PolicyArn: policyArn,
            VersionId
          })
        );
      }
    });

    if (cleanupTasks) {
      await Tasks.safeRun(cleanupTasks);
    }
  } catch (error) {
    if (!(error instanceof NoSuchEntityException)) {
      throw error;
    }
  }
};

export const deletePolicy = async (logger: OperationLogLine, policyArn: Arn) => {
  logger.update(`Deleting IAM policy`);

  try {
    await getIAMClient().send(
      new DeletePolicyCommand({
        PolicyArn: policyArn
      })
    );

    return true;
  } catch (error) {
    if (!(error instanceof NoSuchEntityException)) {
      throw error;
    }

    return false;
  }
};
