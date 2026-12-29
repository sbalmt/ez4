import type { Client, Database, Index, InsensitiveMode } from '@ez4/database';
import type { Environment, Service } from '@ez4/common';
import type { TestEngineInsensitive } from '../common/engines';

export declare class TestDatabase extends Database.Service<TestEngineInsensitive<InsensitiveMode.Enabled>> {
  client: Client<TestDatabase>;

  tables: [
    Database.UseTable<{
      name: 'table';
      indexes: {
        id: Index.Primary;
      };
      relations: {
        'text@next': 'table:id';
      };
      schema: {
        id: string;
        text: string;
        numeric: number;
        flag: boolean;
        optional?: string | null;
        array?: string[] | null;
        mixed: string | number;
        object: {
          text: string;
        };
      };
    }>
  ];

  services: {
    selfClient: Environment.Service<TestDatabase>;
  };
}

export const testStartsWith = ({ selfClient }: Service.Context<TestDatabase>) => {
  selfClient.table.findMany({
    select: {
      next: {
        id: true
      }
    },
    where: {
      text: {
        startsWith: 'a'
      },
      optional: {
        startsWith: 'a',
        insensitive: true
      },
      object: {
        text: {
          startsWith: 'a'
        }
      }
    },
    include: {
      next: {
        where: {
          optional: {
            startsWith: 'a',
            insensitive: true
          }
        }
      }
    }
  });

  selfClient.table.findMany({
    select: {},
    where: {
      // @ts-expect-error Numbers do not support string pattern operators.
      numeric: { startsWith: '1' },

      // @ts-expect-error Booleans do not support string pattern operators.
      flag: { startsWith: 'a' },

      // @ts-expect-error Arrays do not support string prefix matching.
      array: { startsWith: 'a' },

      // @ts-expect-error Objects do not support string prefix matching.
      object: { startsWith: 'a' },

      // @ts-expect-error A mixed string and number field is not always a string.
      mixed: { startsWith: 'a' }
    }
  });

  selfClient.table.findMany({
    select: {},
    where: {
      // @ts-expect-error The prefix must be a string.
      text: { startsWith: 123 }
    }
  });
};
