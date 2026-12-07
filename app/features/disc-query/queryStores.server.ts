import type { Kysely } from 'kysely';

import type { Database } from '../../db/types';
import type { StoreLocationMatch, StoreMatch } from './types';

export async function queryStores(db: Kysely<Database>): Promise<StoreMatch[]> {
  const rows = await db
    .selectFrom('stores as s')
    .leftJoin('store_locations as l', (join) =>
      join.onRef('l.store_id', '=', 's.id').on('l.is_active', '=', true),
    )
    .where('s.is_active', '=', true)
    .select([
      's.id as store_id',
      's.name as store_name',
      's.website_url as store_website_url',
      'l.name as location_name',
      'l.location_type',
      'l.url as location_url',
      'l.street_address',
      'l.postal_code',
      'l.city',
      'l.country_code as location_country_code',
      'l.email',
      'l.phone',
    ])
    .orderBy('s.name')
    .orderBy('l.city')
    .orderBy('l.name')
    .execute();

  const byStore = new Map<number, StoreMatch>();
  for (const row of rows) {
    let store = byStore.get(row.store_id);
    if (store === undefined) {
      store = {
        name: row.store_name,
        websiteUrl: row.store_website_url,
        locations: [],
      };
      byStore.set(row.store_id, store);
    }

    if (row.location_type === null) continue;

    const location: StoreLocationMatch = {
      name: row.location_name,
      locationType: row.location_type,
      url: row.location_url,
      streetAddress: row.street_address,
      postalCode: row.postal_code,
      city: row.city,
      countryCode: row.location_country_code ?? 'FI',
      email: row.email,
      phone: row.phone,
    };
    store.locations.push(location);
  }

  return [...byStore.values()];
}
