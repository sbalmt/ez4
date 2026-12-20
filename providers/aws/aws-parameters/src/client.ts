import type { Client as VaultClient, Vault } from '@ez4/vault';
import type { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';

import { ParameterValueMissingError, SecretNotDeclaredError } from './parameter/errors';

type SsmCache = {
  client: SSMClient;
  GetParameterCommand: typeof GetParameterCommand;
};

let SSM_CACHE: Promise<SsmCache> | undefined;

export namespace Client {
  export const make = <T extends Vault.Service>(parameters: Record<keyof T['secrets'], string>): VaultClient<T> => ({
    async read(name) {
      const parameterName = parameters[name];

      if (!parameterName) {
        throw new SecretNotDeclaredError(String(name));
      }

      const { client, GetParameterCommand } = await getClient();

      const result = await client.send(
        new GetParameterCommand({
          Name: `/${parameterName}`,
          WithDecryption: true
        })
      );

      if (result.Parameter?.Value === undefined) {
        throw new ParameterValueMissingError(parameterName);
      }

      return result.Parameter.Value;
    }
  });
}

const getClient = async () => {
  if (!SSM_CACHE) {
    SSM_CACHE = import('@aws-sdk/client-ssm')
      .then(({ SSMClient, GetParameterCommand }) => {
        return {
          client: new SSMClient(),
          GetParameterCommand
        };
      })
      .catch((error) => {
        SSM_CACHE = undefined;
        throw error;
      });
  }

  return SSM_CACHE;
};
