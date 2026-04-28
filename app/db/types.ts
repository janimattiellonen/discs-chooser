import type { ColumnType, Generated } from 'kysely';

export type DiscType = 'putter' | 'midrange' | 'fairway_driver' | 'distance_driver';

type Timestamp = ColumnType<Date, Date | string | undefined, Date | string>;

export interface Database {
  test: TestTable;
  manufacturers: ManufacturersTable;
  plastics: PlasticsTable;
  discs: DiscsTable;
}

export interface TestTable {
  id: Generated<number>;
  name: string;
}

export interface ManufacturersTable {
  id: Generated<number>;
  name: string;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface PlasticsTable {
  id: Generated<number>;
  manufacturer_id: number;
  name: string;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface DiscsTable {
  id: Generated<number>;
  name: string;
  type: DiscType | null;
  manufacturer_id: number | null;
  plastic_id: number | null;
  speed: number | null;
  glide: number | null;
  turn: number | null;
  fade: number | null;
  created_at: Timestamp;
  updated_at: Timestamp;
}
