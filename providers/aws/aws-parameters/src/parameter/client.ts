import type { OperationLogLine, ResourceTags } from '@ez4/aws-common';
import type { SecretType } from '@ez4/vault';

import { getTagList, waitCreation } from '@ez4/aws-common';

import {
  PutParameterCommand,
  DeleteParameterCommand,
  AddTagsToResourceCommand,
  RemoveTagsFromResourceCommand,
  ParameterNotFound
} from '@aws-sdk/client-ssm';

import { getParameterType } from '../utils/parameter';
import { getSSMClient } from '../utils/deploy';

export type CreateRequest = {
  name: string;
  type: SecretType;
  value: string;
  tags?: ResourceTags;
};

export type CreateResponse = {
  name: string;
};

export type UpdateRequest = Omit<CreateRequest, 'tags'>;

export const createParameter = async (logger: OperationLogLine, request: CreateRequest): Promise<CreateResponse> => {
  logger.update('Creating parameter');

  const { name, value, type, tags } = request;

  const client = getSSMClient();

  // If the parameter was deleted less than 30 seconds ago, the creation may fail.
  // The `waitCreation` will keep retrying until max attempts.
  await waitCreation(
    () => {
      return client.send(
        new PutParameterCommand({
          Name: `/${name}`,
          Type: getParameterType(type),
          Overwrite: false,
          Value: value,
          Tags: getTagList({
            ...tags,
            ManagedBy: 'EZ4'
          })
        })
      );
    },
    {
      errors: ['ParameterAlreadyExists'],
      maxDelay: 10,
      attempts: 7
    }
  );

  return {
    name
  };
};

export const updateParameter = async (logger: OperationLogLine, request: UpdateRequest) => {
  logger.update('Updating parameter');

  const { name, value, type } = request;

  await getSSMClient().send(
    new PutParameterCommand({
      Name: `/${name}`,
      Type: getParameterType(type),
      Overwrite: true,
      Value: value
    })
  );
};

export const deleteParameter = async (logger: OperationLogLine, name: string) => {
  logger.update('Deleting parameter');

  try {
    await getSSMClient().send(
      new DeleteParameterCommand({
        Name: `/${name}`
      })
    );

    return true;
  } catch (error) {
    if (!(error instanceof ParameterNotFound)) {
      throw error;
    }

    return false;
  }
};

export const tagParameter = async (logger: OperationLogLine, name: string, tags: ResourceTags) => {
  logger.update('Tag parameter');

  await getSSMClient().send(
    new AddTagsToResourceCommand({
      ResourceType: 'Parameter',
      ResourceId: `/${name}`,
      Tags: getTagList({
        ...tags,
        ManagedBy: 'EZ4'
      })
    })
  );
};

export const untagParameter = async (logger: OperationLogLine, name: string, tagKeys: string[]) => {
  logger.update('Untag parameter');

  await getSSMClient().send(
    new RemoveTagsFromResourceCommand({
      ResourceType: 'Parameter',
      ResourceId: `/${name}`,
      TagKeys: tagKeys
    })
  );
};
