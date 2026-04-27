import type { Generated } from 'kysely';

export interface Database {
  test: TestTable;
}

export interface TestTable {
  id: Generated<number>;
  name: string;
}
