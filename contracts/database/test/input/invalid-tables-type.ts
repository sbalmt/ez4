import type { Database } from '@ez4/database';
import type { TestEngine } from '../common/engines';

export interface NotTables {
  value: string;
}

export declare class TestDatabase extends Database.Service<TestEngine> {
  // @ts-expect-error Tables must be a tuple.
  tables: NotTables;
}
