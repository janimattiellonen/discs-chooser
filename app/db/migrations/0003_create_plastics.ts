import { sql, type Kysely } from 'kysely';

export async function up(db: Kysely<unknown>): Promise<void> {
  await sql`
    CREATE TABLE plastics (
      id SERIAL PRIMARY KEY,
      manufacturer_id INTEGER NOT NULL REFERENCES manufacturers(id) ON DELETE RESTRICT,
      name TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE (manufacturer_id, name)
    )
  `.execute(db);

  await sql`
    CREATE TRIGGER plastics_set_updated_at
      BEFORE UPDATE ON plastics
      FOR EACH ROW
      EXECUTE FUNCTION set_updated_at()
  `.execute(db);
}

export async function down(db: Kysely<unknown>): Promise<void> {
  await sql`DROP TABLE plastics`.execute(db);
}
