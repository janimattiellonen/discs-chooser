import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    CREATE TYPE disc_type AS ENUM ('putter', 'midrange', 'fairway_driver', 'distance_driver')
  `.execute(db);

  await sql`
    CREATE TABLE discs (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      type disc_type,
      manufacturer_id INTEGER REFERENCES manufacturers(id) ON DELETE SET NULL,
      plastic_id INTEGER REFERENCES plastics(id) ON DELETE SET NULL,
      speed NUMERIC(3, 1),
      glide NUMERIC(3, 1),
      turn NUMERIC(3, 1),
      fade NUMERIC(3, 1),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `.execute(db);

  await sql`CREATE INDEX discs_manufacturer_id_idx ON discs(manufacturer_id)`.execute(db);
  await sql`CREATE INDEX discs_plastic_id_idx ON discs(plastic_id)`.execute(db);

  await sql`
    CREATE TRIGGER discs_set_updated_at
      BEFORE UPDATE ON discs
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at()
  `.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`DROP TABLE discs`.execute(db);
  await sql`DROP TYPE disc_type`.execute(db);
}
