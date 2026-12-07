import { sql, type Kysely } from 'kysely';

import type { Database } from '../../db/types';

// Maps a free-form manufacturer string (typically the LLM's output) to the
// canonical name stored in the manufacturers table by comparing both sides
// after lowercasing and stripping non-alphanumeric characters. Lets
// "Latitude 64", "latitude64", and "Latitude  64°" all resolve to
// "Latitude 64°". Returns null when nothing matches.
export async function resolveManufacturer(
  db: Kysely<Database>,
  input: string,
): Promise<string | null> {
  const row = await db
    .selectFrom('manufacturers')
    .select('name')
    .where(
      sql<boolean>`lower(regexp_replace(name, '[^a-z0-9]', '', 'gi')) = lower(regexp_replace(${input}, '[^a-z0-9]', '', 'gi'))`,
    )
    .executeTakeFirst();
  return row?.name ?? null;
}
