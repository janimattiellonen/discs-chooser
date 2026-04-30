import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    CREATE TYPE store_location_type AS ENUM ('physical', 'online')
  `.execute(db);

  await sql`
    CREATE TABLE store_locations (
      id SERIAL PRIMARY KEY,
      store_id INTEGER NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
      name TEXT,
      location_type store_location_type NOT NULL,
      url TEXT,
      street_address TEXT,
      postal_code TEXT,
      city TEXT,
      country_code CHAR(2) NOT NULL DEFAULT 'FI',
      email TEXT,
      phone TEXT,
      latitude NUMERIC(9, 6),
      longitude NUMERIC(9, 6),
      notes TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CONSTRAINT store_locations_physical_has_address CHECK (
        location_type <> 'physical'
        OR (street_address IS NOT NULL AND city IS NOT NULL)
      ),
      CONSTRAINT store_locations_lat_lng_paired CHECK (
        (latitude IS NULL) = (longitude IS NULL)
      )
    )
  `.execute(db);

  await sql`CREATE INDEX store_locations_store_id_idx ON store_locations(store_id)`.execute(db);
  await sql`CREATE INDEX store_locations_city_idx ON store_locations(city)`.execute(db);
  await sql`
    CREATE INDEX store_locations_lat_lng_idx
      ON store_locations(latitude, longitude)
      WHERE latitude IS NOT NULL AND longitude IS NOT NULL
  `.execute(db);

  await sql`
    CREATE TRIGGER store_locations_set_updated_at
      BEFORE UPDATE ON store_locations
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at()
  `.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`DROP TABLE store_locations`.execute(db);
  await sql`DROP TYPE store_location_type`.execute(db);
}
