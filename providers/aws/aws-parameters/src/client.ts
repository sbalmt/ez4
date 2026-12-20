import type { Client as VaultClient, Vault } from '@ez4/vault';
import type { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';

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

  type CachedParameter = {
    readAt: number;
    value: string;
  };

  type CacheEntry = {
    cached?: CachedParameter;
    pending?: Promise<string>;
  };

  export const make = <T extends Vault.Service>(parameters: Record<keyof T['secrets'], Parameter>): VaultClient<T> => {
    const parametersCache = new Map<keyof T['secrets'], CacheEntry>();

    return {
      read(name, options) {
        const parameter = parameters[name];

        if (!parameter?.name) {
          return Promise.reject(new SecretNotDeclaredError(String(name)));
        }

        const ttl = options?.ttl ?? parameter.ttl ?? 0;

        if (!(ttl > 0)) {
          return getParameterValue(parameter.name).then(({ value }) => value);
        }

        const entry = parametersCache.get(name) ?? {};
        const cached = entry.cached;

        if (cached && (performance.now() - cached.readAt) / 1000 < ttl) {
          return Promise.resolve(cached.value);
        }

        if (entry.pending) {
          return entry.pending;
        }

        const request: Promise<string> = getParameterValue(parameter.name)
          .then((cached) => {
            if (parametersCache.get(name) === entry) {
              entry.cached = cached;
            }

            return cached.value;
          })
          .finally(() => {
            if (parametersCache.get(name) === entry) {
              delete entry.pending;

              if (!entry.cached) {
                parametersCache.delete(name);
              }
            }
          });

        entry.pending = request;

        parametersCache.set(name, entry);

        return request;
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

  return {
    value: result.Parameter.Value,
    readAt: performance.now()
  };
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
