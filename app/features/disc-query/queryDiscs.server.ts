import { sql, type Kysely } from 'kysely';

import type { Database } from '../../db/types';
import { STABILITY_RANGES, USE_CASE_FILTERS } from './constants';
import type { DiscFilters, DiscMatch } from './types';

export interface QueryDiscsParams {
  filters: DiscFilters;
  ignoreSoftFilters?: boolean;
}

export async function queryDiscs(
  db: Kysely<Database>,
  params: QueryDiscsParams,
): Promise<DiscMatch[]> {
  const { filters, ignoreSoftFilters = false } = params;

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
    ]);

  if (filters.manufacturer !== null) {
    q = q.where('m.name', '=', filters.manufacturer);
  }
  if (filters.category !== null) {
    q = q.where('d.type', '=', filters.category);
  }
  if (filters.speed_min !== null) {
    q = q.where('d.speed', '>=', filters.speed_min);
  }
  if (filters.speed_max !== null) {
    q = q.where('d.speed', '<=', filters.speed_max);
  }
  if (filters.glide_min !== null) {
    q = q.where('d.glide', '>=', filters.glide_min);
  }
  if (filters.glide_max !== null) {
    q = q.where('d.glide', '<=', filters.glide_max);
  }
  if (filters.turn_min !== null) {
    q = q.where('d.turn', '>=', filters.turn_min);
  }
  if (filters.turn_max !== null) {
    q = q.where('d.turn', '<=', filters.turn_max);
  }
  if (filters.fade_min !== null) {
    q = q.where('d.fade', '>=', filters.fade_min);
  }
  if (filters.fade_max !== null) {
    q = q.where('d.fade', '<=', filters.fade_max);
  }

  if (!ignoreSoftFilters && filters.stability !== null) {
    const r = STABILITY_RANGES[filters.stability];
    if (r.turnMin !== null) q = q.where('d.turn', '>=', r.turnMin);
    if (r.turnMax !== null) q = q.where('d.turn', '<=', r.turnMax);
    if (r.fadeMin !== null) q = q.where('d.fade', '>=', r.fadeMin);
    if (r.fadeMax !== null) q = q.where('d.fade', '<=', r.fadeMax);
  }

  if (!ignoreSoftFilters && filters.use_case !== null) {
    const u = USE_CASE_FILTERS[filters.use_case];
    if (u !== undefined) {
      if (u.turnMin !== undefined) q = q.where('d.turn', '>=', u.turnMin);
      if (u.turnMax !== undefined) q = q.where('d.turn', '<=', u.turnMax);
      if (u.fadeMin !== undefined) q = q.where('d.fade', '>=', u.fadeMin);
      if (u.fadeMax !== undefined) q = q.where('d.fade', '<=', u.fadeMax);
      if (u.type !== undefined) q = q.where('d.type', 'in', u.type);
    }
  }

  return q.orderBy(sql`random()`).limit(filters.limit).execute();
}
