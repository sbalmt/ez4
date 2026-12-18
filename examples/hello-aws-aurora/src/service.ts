import type { PostgresEngine } from '@ez4/aws-aurora/client';
import type { Database, Index } from '@ez4/database';
import type { TableSchema } from './types';

/**
 * Example of AWS Aurora deployed with EZ4.
 */
export declare class Db extends Database.Service<PostgresEngine> {
  /**
   * Database scalability with one read replica.
   */
  scalability: Database.UseScalability<{
    minCapacity: 0;
    maxCapacity: 2;
    replicas: 1;
  }>;

  /**
   * Database tables.
   */
  tables: [
    Database.UseTable<{
      name: 'table';
      schema: TableSchema;
      indexes: {
        id: Index.Primary;
      };
    }>
  ];
}
