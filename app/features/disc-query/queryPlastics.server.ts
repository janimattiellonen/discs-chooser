import type { Kysely } from 'kysely';

import type { Database } from '../../db/types';
import { PLASTIC_TIERS } from './constants';
import type { PlasticMatch, PlasticTier } from './types';

export interface QueryPlasticsParams {
  manufacturer: string;
  tier: PlasticTier;
}

export async function queryPlasticsByTier(
  db: Kysely<Database>,
  params: QueryPlasticsParams,
): Promise<PlasticMatch[]> {
  const lines = PLASTIC_TIERS[params.manufacturer]?.[params.tier];
  if (lines === undefined || lines.length === 0) {
    return [];
  }

  return db
    .selectFrom('plastics as p')
    .innerJoin('manufacturers as m', 'm.id', 'p.manufacturer_id')
    .where('m.name', '=', params.manufacturer)
    .where('p.name', 'in', lines)
    .select(['p.name', 'm.name as manufacturer'])
    .orderBy('p.name')
    .execute();
}

export async function queryAllPlastics(
  db: Kysely<Database>,
  manufacturer: string,
): Promise<PlasticMatch[]> {
  return db
    .selectFrom('plastics as p')
    .innerJoin('manufacturers as m', 'm.id', 'p.manufacturer_id')
    .where('m.name', '=', manufacturer)
    .select(['p.name', 'm.name as manufacturer'])
    .orderBy('p.name')
    .execute();
}
