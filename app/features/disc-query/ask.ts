import { existsSync } from 'node:fs';

import { Kysely, PostgresDialect } from 'kysely';
import { Pool, types } from 'pg';

import type { Database } from '../../db/types';
import { askAboutDiscs } from './askAboutDiscs.server';

if (existsSync('.env')) {
  process.loadEnvFile('.env');
}

types.setTypeParser(types.builtins.NUMERIC, parseFloat);

async function main(): Promise<void> {
  const question = process.argv.slice(2).join(' ').trim();
  if (question === '') {
    console.error('Usage: npm run ask -- "<your disc question>"');
    process.exit(1);
  }

  const db = new Kysely<Database>({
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

  try {
    const result = await askAboutDiscs(db, question);

    console.log('--- extracted filters ---');
    console.log(JSON.stringify(result.filters, null, 2));
    console.log();

    console.log(`--- matched discs (${result.discs.length})${result.fallbackUsed ? ' [fallback: soft filters dropped]' : ''} ---`);
    for (const d of result.discs) {
      console.log(
        `${d.manufacturer ?? '?'} ${d.name} — ${d.type ?? '?'} ${d.speed ?? '?'}/${d.glide ?? '?'}/${d.turn ?? '?'}/${d.fade ?? '?'}`,
      );
    }
    console.log();

    if (result.plastics.length > 0) {
      console.log(`--- matched plastics (${result.plastics.length}) ---`);
      for (const p of result.plastics) {
        console.log(`${p.manufacturer} ${p.name}`);
      }
      console.log();
    }

    console.log('--- answer ---');
    console.log(result.answer);
  } finally {
    await db.destroy();
  }
}

await main();
