import { Kysely, PostgresDialect } from 'kysely';
import { Pool, types } from 'pg';

import type { Database } from './types';

types.setTypeParser(types.builtins.NUMERIC, parseFloat);

const pool = new Pool({
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5437),
  user: process.env.DB_USER ?? 'discs',
  password: process.env.DB_PASSWORD ?? 'discs',
  database: process.env.DB_NAME ?? 'discs_chooser',
});

export const db = new Kysely<Database>({
  dialect: new PostgresDialect({ pool }),
});
