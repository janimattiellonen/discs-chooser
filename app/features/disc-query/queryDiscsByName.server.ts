import type { Kysely } from 'kysely';

import type { Database } from '../../db/types';
import type { DiscMatch } from './types';

export interface QueryDiscsByNameParams {
  names: string[];
  manufacturer: string | null;
}

// Case-insensitive exact match on disc name. Manufacturer is optional —
// when omitted, search across all manufacturers.
export async function queryDiscsByName(
  db: Kysely<Database>,
  params: QueryDiscsByNameParams,
): Promise<DiscMatch[]> {
  const { names, manufacturer } = params;
  if (names.length === 0) return [];

  let q = db
    .selectFrom('discs as d')
    .leftJoin('manufacturers as m', 'm.id', 'd.manufacturer_id')
    .select([
      'd.name',
      'd.type',
      'd.speed',
      'd.glide',
      'd.turn',
      'd.fade',
      'm.name as manufacturer',
    ])
    .where((eb) => eb.or(names.map((n) => eb('d.name', 'ilike', n))));

  if (manufacturer !== null) {
    q = q.where('m.name', '=', manufacturer);
  }

  return q.orderBy('d.name').execute();
}
