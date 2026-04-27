import { existsSync, promises as fs } from 'node:fs';
import * as path from 'node:path';

import {
  FileMigrationProvider,
  Kysely,
  Migrator,
  PostgresDialect,
  type MigrationResultSet,
} from 'kysely';
import { Pool } from 'pg';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

const direction = process.argv[2] ?? 'latest';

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

  const migrator = new Migrator({
    db,
    provider: new FileMigrationProvider({
      fs,
      path,
      migrationFolder: path.join(import.meta.dirname, 'migrations'),
    }),
  });

  const { error, results }: MigrationResultSet =
    direction === 'rollback'
      ? await migrator.migrateDown()
      : await migrator.migrateToLatest();

  results?.forEach((it) => {
    const verb = it.direction === 'Up' ? 'applied' : 'rolled back';
    if (it.status === 'Success') {
      console.log(`migration "${it.migrationName}" ${verb}`);
    } else if (it.status === 'Error') {
      console.error(`migration "${it.migrationName}" failed`);
    }
  });

  if (!results || results.length === 0) {
    console.log('no migrations to run');
  }

  await db.destroy();

  if (error) {
    console.error('migration failed');
    console.error(error);
    process.exit(1);
  }
}

await main();
