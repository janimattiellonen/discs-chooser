import type { ColumnType, Generated } from 'kysely';

export type DiscType = 'putter' | 'midrange' | 'fairway_driver' | 'distance_driver';

export type StoreLocationType = 'physical' | 'online';

type Timestamp = ColumnType<Date, Date | string | undefined, Date | string>;

export interface Database {
  test: TestTable;
  manufacturers: ManufacturersTable;
  plastics: PlasticsTable;
  discs: DiscsTable;
  stores: StoresTable;
  store_locations: StoreLocationsTable;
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

export interface StoresTable {
  id: Generated<number>;
  name: string;
  slug: string;
  website_url: string | null;
  description: string | null;
  country_code: ColumnType<string, string | undefined, string>;
  is_active: ColumnType<boolean, boolean | undefined, boolean>;
  created_at: Timestamp;
  updated_at: Timestamp;
}

export interface StoreLocationsTable {
  id: Generated<number>;
  store_id: number;
  name: string | null;
  location_type: StoreLocationType;
  url: string | null;
  street_address: string | null;
  postal_code: string | null;
  city: string | null;
  country_code: ColumnType<string, string | undefined, string>;
  email: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
  is_active: ColumnType<boolean, boolean | undefined, boolean>;
  created_at: Timestamp;
  updated_at: Timestamp;
}
