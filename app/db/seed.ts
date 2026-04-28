import { existsSync } from 'node:fs';

import { Kysely, PostgresDialect, sql } from 'kysely';
import { Pool } from 'pg';

import { generateSeedQueries } from './seed-sql';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

async function main(): Promise<void> {
  const db = new Kysely<unknown>({
    dialect: new PostgresDialect({
      pool: new Pool({
        host: process.env.DB_HOST ?? 'localhost',
        port: Number(process.env.DB_PORT ?? 5437),
        user: process.env.DB_USER ?? 'discs',
        password: process.env.DB_PASSWORD ?? 'discs',
        database: process.env.DB_NAME ?? 'discs_chooser',
      }),
    }),
  });

  const queries = await generateSeedQueries();

  try {
    await db.transaction().execute(async (trx) => {
      for (const query of queries) {
        await sql.raw(query).execute(trx);
      }
    });
    console.log(`seed: executed ${queries.length} queries`);
  } finally {
    await db.destroy();
  }
}

await main();
