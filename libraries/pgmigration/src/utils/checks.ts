import type { SqlBuilder, SqlFilters } from '@ez4/pgsql';

export const getCheckDatabaseExistsQuery = (builder: SqlBuilder, database: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .from('pg_database')
    .where({
      datname: builder.rawString(database)
    })
    .build();

  return query;
};

export const getCheckConstraintExistsQuery = (builder: SqlBuilder, table: string, name: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .from('pg_constraint')
    .where({
      conrelid: builder.rawValue(`${builder.rawString(table).build()}::regclass`),
      conname: builder.rawString(name)
    })
    .build();

  return query;
};

export const getCheckColumnExistsQuery = (builder: SqlBuilder, table: string, column: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .where({
      NOT: {
        exists: builder
          .select()
          .from(builder.rawValue('information_schema.columns'))
          .rawColumn(1)
          .where({
            column_name: builder.rawString(column),
            table_name: builder.rawString(table)
          })
      }
    })
    .build();

  return query;
};

export const getCheckConstraintInvalidQuery = (builder: SqlBuilder, table: string, name: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .where({
      NOT: {
        exists: builder
          .select()
          .from('pg_constraint')
          .rawColumn(1)
          .where({
            conrelid: builder.rawValue(`${builder.rawString(table).build()}::regclass`),
            convalidated: builder.rawValue('true'),
            conname: builder.rawString(name)
          })
      }
    })
    .build();

  return query;
};

export const getCheckConstraintValidQuery = (builder: SqlBuilder, table: string, name: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .from('pg_constraint')
    .where({
      conrelid: builder.rawValue(`${builder.rawString(table).build()}::regclass`),
      convalidated: builder.rawValue('true'),
      conname: builder.rawString(name)
    })
    .build();

  return query;
};

export const getCheckConstraintRecordsQuery = (builder: SqlBuilder, table: string, filters: SqlFilters) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .from(table)
    .where({
      NOT: filters
    })
    .take(1)
    .build();

  return query;
};

export const getCheckRunningValidationQuery = (builder: SqlBuilder, name: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .from('pg_stat_activity')
    .where({
      state: builder.rawString('active'),
      AND: [
        {
          query: {
            startsWith: builder.rawString('ALTER TABLE')
          }
        },
        {
          query: {
            contains: builder.rawString(`"${name}"`)
          }
        }
      ]
    })
    .take(1)
    .build();

  return query;
};

export const getIndexInvalidQuery = (builder: SqlBuilder, name: string) => {
  const [query] = builder
    .select()
    .rawColumn(1)
    .from('pg_index')
    .where({
      indexrelid: builder.rawValue(`${builder.rawString(name).build()}::regclass`),
      OR: [
        {
          indisvalid: builder.rawValue('false')
        },
        {
          indisready: builder.rawValue('false')
        }
      ]
    })
    .build();

  return query;
};

export const getCheckUniqueRecordsQuery = (builder: SqlBuilder, table: string, columns: string[]) => {
  const filters = columns.reduce<SqlFilters>((filters, column) => {
    filters[column] = { isNull: false };
    return filters;
  }, {});

  const [query] = builder
    .select()
    .rawColumn(1)
    .from(table)
    .where(filters)
    .group(...columns)
    .having({
      '*': {
        count: true,
        gt: builder.rawValue('1')
      }
    })
    .take(1)
    .build();

  return query;
};
