import type { Client, Database, Index, InsensitiveMode } from '@ez4/database';
import type { Environment, Service } from '@ez4/common';
import type { WhereOperators } from '../../src/services/query/where';
import type { TestEngineInsensitive } from '../common/engines';

import { assertType } from '@ez4/utils';

assertType<true, 'contains' extends WhereOperators ? true : false>(true);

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
        optional?: string | null;
        array?: string[] | null;
        mixed: string | number;
        flag: boolean;
        empty: null;
        object: {
          text: string;
          numeric: number;
        };
      };
    }>
  ];

  services: {
    selfClient: Environment.Service<TestDatabase>;
  };
}

export const testContains = ({ selfClient }: Service.Context<TestDatabase>) => {
  selfClient.table.findMany({
    select: {
      next: {
        id: true
      }
    },
    where: {
      text: {
        contains: 'a'
      },
      array: {
        contains: ['a']
      },
      object: {
        text: {
          contains: 'b'
        }
      },
      AND: [
        {
          optional: {
            contains: 'c',
            insensitive: true
          }
        }
      ]
    },
    include: {
      next: {
        where: {
          array: {
            contains: ['b']
          }
        }
      }
    }
  });

  selfClient.table.findMany({
    select: {},
    where: {
      // @ts-expect-error Booleans do not support string pattern operators.
      flag: { contains: true },

      // @ts-expect-error A null-only field cannot match a string pattern.
      empty: { contains: 'a' },

      // @ts-expect-error A mixed string and number field is not always a string.
      mixed: { contains: 'a' },

      object: {
        // @ts-expect-error Nested numbers do not support string pattern operators.
        numeric: { contains: 1 }
      }
    }
  });

  selfClient.table.findMany({
    select: {},
    where: {
      // @ts-expect-error Numbers do not support containment.
      numeric: { contains: 1 }
    }
  });

  selfClient.table.findMany({
    select: {},
    where: {
      // @ts-expect-error Objects do not support this containment filter.
      object: { contains: { text: 'a' } },

      // @ts-expect-error A string field requires a string operand.
      text: { contains: 123 },

      // @ts-expect-error An array field requires an array of the correct element type.
      array: { contains: [123] }
    }
  });

  selfClient.table.findMany({
    select: {
      next: {
        id: true
      }
    },
    include: {
      next: {
        where: {
          // @ts-expect-error Relation filters apply the same field restrictions.
          numeric: { contains: 1 }
        }
      }
    }
  });
};
