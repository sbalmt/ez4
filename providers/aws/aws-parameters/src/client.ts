import type { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import type { Client as VaultClient, Vault } from '@ez4/vault';

import { Cache } from '@ez4/utils';

import { ParameterValueMissingError, SecretNotDeclaredError } from './parameter/errors';

type SsmCache = {
  client: SSMClient;
  GetParameterCommand: typeof GetParameterCommand;
};

let SSM_CACHE: Promise<SsmCache> | undefined;

export namespace Client {
  export type Parameter = {
    name: string;
    ttl?: number;
  };

  export const make = <T extends Vault.Service>(parameters: Record<keyof T['secrets'], Parameter>): VaultClient<T> => {
    const parametersCache = new Cache.Async<keyof T['secrets'], string>({
      onResolve(name) {
        const parameter = parameters[name];

        if (!parameter?.name) {
          throw new SecretNotDeclaredError(String(name));
        }

        return getParameterValue(parameter.name);
      }
    });

    return {
      read(name, options) {
        const parameter = parameters[name];

        if (!parameter?.name) {
          return Promise.reject(new SecretNotDeclaredError(String(name)));
        }

        const ttl = options?.ttl ?? parameter.ttl ?? 0;

        return parametersCache.get(name, ttl);
      }
    };
  };
}

const getParameterValue = async (name: string) => {
  const { client, GetParameterCommand } = await getClient();

  const result = await client.send(
    new GetParameterCommand({
      Name: `/${name}`,
      WithDecryption: true
    })
  );

  if (result.Parameter?.Value === undefined) {
    throw new ParameterValueMissingError(name);
  }

  return result.Parameter.Value;
};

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
