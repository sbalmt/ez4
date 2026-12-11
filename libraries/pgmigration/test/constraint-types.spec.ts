import type { ObjectSchemaProperties } from '@ez4/schema';

import { describe, it } from 'node:test';
import { deepEqual } from 'assert/strict';

import { getTableRepository } from '@ez4/pgclient/library';
import { getCreateQueries } from '@ez4/pgmigration';
import { SchemaType } from '@ez4/schema';

describe('migration :: constraint types tests', () => {
  const getDatabaseTables = (properties: ObjectSchemaProperties) => {
    return getTableRepository([
      {
        name: 'table',
        indexes: [],
        relations: [],
        schema: {
          type: SchemaType.Object,
          properties
        }
      }
    ]);
  };

  it('assert :: enum type', async () => {
    const targetTable = getDatabaseTables({
      column: {
        type: SchemaType.Enum,
        options: [
          {
            value: 'foo'
          },
          {
            value: 123
          }
        ]
      }
    });

    const queries = getCreateQueries(targetTable);

    deepEqual(queries, {
      tables: [
        {
          query: `CREATE TABLE IF NOT EXISTS "table" ("column" text NOT null)`
        }
      ],
      constraints: [
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "conname" = 'table_column_ck'`,
          assert: `SELECT 1 FROM "table" WHERE NOT "column" IN ('foo', '123') LIMIT 1`,
          query: `ALTER TABLE IF EXISTS "table" ADD CONSTRAINT "table_column_ck" CHECK ("column" IN ('foo', '123')) NOT VALID`,
          name: 'table_column_ck'
        },
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck'`,
          query: `ALTER TABLE IF EXISTS "table" VALIDATE CONSTRAINT "table_column_ck"`
        }
      ],
      validations: [
        {
          check: `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck')`,
          retry: `SELECT 1 FROM "pg_stat_activity" WHERE "state" = 'active' AND ("query" LIKE 'ALTER TABLE' || '%' AND "query" LIKE '%' || '"table_column_ck"' || '%') LIMIT 1`,
          name: 'table_column_ck'
        }
      ],
      relations: [],
      indexes: []
    });
  });

  it('assert :: enum type (empty)', async () => {
    const targetTable = getDatabaseTables({
      column: {
        type: SchemaType.Enum,
        options: []
      }
    });

    const queries = getCreateQueries(targetTable);

    deepEqual(queries, {
      tables: [
        {
          query: `CREATE TABLE IF NOT EXISTS "table" ("column" text NOT null)`
        }
      ],
      constraints: [
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "conname" = 'table_column_ck'`,
          assert: 'SELECT 1 FROM "table" WHERE NOT false LIMIT 1',
          query: `ALTER TABLE IF EXISTS "table" ADD CONSTRAINT "table_column_ck" CHECK (false) NOT VALID`,
          name: 'table_column_ck'
        },
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck'`,
          query: `ALTER TABLE IF EXISTS "table" VALIDATE CONSTRAINT "table_column_ck"`
        }
      ],
      validations: [
        {
          check: `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck')`,
          retry: `SELECT 1 FROM "pg_stat_activity" WHERE "state" = 'active' AND ("query" LIKE 'ALTER TABLE' || '%' AND "query" LIKE '%' || '"table_column_ck"' || '%') LIMIT 1`,
          name: 'table_column_ck'
        }
      ],
      relations: [],
      indexes: []
    });
  });

  it('assert :: literal boolean', async () => {
    const targetTable = getDatabaseTables({
      column: {
        type: SchemaType.Boolean,
        definitions: {
          value: true
        }
      }
    });

    const queries = getCreateQueries(targetTable);

    deepEqual(queries, {
      tables: [
        {
          query: `CREATE TABLE IF NOT EXISTS "table" ("column" boolean NOT null)`
        }
      ],
      constraints: [
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "conname" = 'table_column_ck'`,
          assert: 'SELECT 1 FROM "table" WHERE NOT "column" = true LIMIT 1',
          query: `ALTER TABLE IF EXISTS "table" ADD CONSTRAINT "table_column_ck" CHECK ("column" = true) NOT VALID`,
          name: 'table_column_ck'
        },
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck'`,
          query: `ALTER TABLE IF EXISTS "table" VALIDATE CONSTRAINT "table_column_ck"`
        }
      ],
      validations: [
        {
          check: `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck')`,
          retry: `SELECT 1 FROM "pg_stat_activity" WHERE "state" = 'active' AND ("query" LIKE 'ALTER TABLE' || '%' AND "query" LIKE '%' || '"table_column_ck"' || '%') LIMIT 1`,
          name: 'table_column_ck'
        }
      ],
      relations: [],
      indexes: []
    });
  });

  it('assert :: literal number', async () => {
    const targetTable = getDatabaseTables({
      column: {
        type: SchemaType.Number,
        definitions: {
          value: 123
        }
      }
    });

    const queries = getCreateQueries(targetTable);

    deepEqual(queries, {
      tables: [
        {
          query: `CREATE TABLE IF NOT EXISTS "table" ("column" decimal NOT null)`
        }
      ],
      constraints: [
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "conname" = 'table_column_ck'`,
          assert: 'SELECT 1 FROM "table" WHERE NOT "column" = 123 LIMIT 1',
          query: `ALTER TABLE IF EXISTS "table" ADD CONSTRAINT "table_column_ck" CHECK ("column" = 123) NOT VALID`,
          name: 'table_column_ck'
        },
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck'`,
          query: `ALTER TABLE IF EXISTS "table" VALIDATE CONSTRAINT "table_column_ck"`
        }
      ],
      validations: [
        {
          check: `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck')`,
          retry: `SELECT 1 FROM "pg_stat_activity" WHERE "state" = 'active' AND ("query" LIKE 'ALTER TABLE' || '%' AND "query" LIKE '%' || '"table_column_ck"' || '%') LIMIT 1`,
          name: 'table_column_ck'
        }
      ],
      relations: [],
      indexes: []
    });
  });

  it('assert :: literal string', async () => {
    const targetTable = getDatabaseTables({
      column: {
        type: SchemaType.String,
        definitions: {
          value: 'foo'
        }
      }
    });

    const queries = getCreateQueries(targetTable);

    deepEqual(queries, {
      tables: [
        {
          query: `CREATE TABLE IF NOT EXISTS "table" ("column" text NOT null)`
        }
      ],
      constraints: [
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "conname" = 'table_column_ck'`,
          assert: `SELECT 1 FROM "table" WHERE NOT "column" = 'foo' LIMIT 1`,
          query: `ALTER TABLE IF EXISTS "table" ADD CONSTRAINT "table_column_ck" CHECK ("column" = 'foo') NOT VALID`,
          name: 'table_column_ck'
        },
        {
          check: `SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck'`,
          query: `ALTER TABLE IF EXISTS "table" VALIDATE CONSTRAINT "table_column_ck"`
        }
      ],
      validations: [
        {
          check: `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM "pg_constraint" WHERE "conrelid" = 'table'::regclass AND "convalidated" = true AND "conname" = 'table_column_ck')`,
          retry: `SELECT 1 FROM "pg_stat_activity" WHERE "state" = 'active' AND ("query" LIKE 'ALTER TABLE' || '%' AND "query" LIKE '%' || '"table_column_ck"' || '%') LIMIT 1`,
          name: 'table_column_ck'
        }
      ],
      relations: [],
      indexes: []
    });
  });
});
