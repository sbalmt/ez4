import type { PgClientDriver } from '../../types/driver';

import { SqlBuilder } from '@ez4/pgsql';

export const createQueryBuilder = (driver: PgClientDriver) => {
  return new SqlBuilder({
    onPrepareVariable: (value, { index, schema, json }) => {
      const field = index.toString();

      return driver.prepareVariable(field, value, schema, json);
    }
  });
};
