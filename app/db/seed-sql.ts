import { promises as fs } from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const RENAMES: Record<string, string> = {
  'Gateway Disc Sports': 'Gateway',
  'Prodigy Disc': 'Prodigy',
  'Innova Disc Golf': 'Innova',
  'MVP Disc Sports': 'MVP',
};

const DISC_TYPE_MAP: Record<string, string> = {
  Putter: 'putter',
  Midrange: 'midrange',
  'Fairway driver': 'fairway_driver',
  'Distance driver': 'distance_driver',
};

interface DiscEntry {
  name: string;
  type: string | null;
  speed: number | null;
  glide: number | null;
  turn: number | null;
  fade: number | null;
}

interface DiscDataFile {
  manufacturer: string;
  plastics?: string[];
  discs?: DiscEntry[];
}

interface StoreLocationEntry {
  name: string | null;
  location_type: 'physical' | 'online';
  url: string | null;
  street_address: string | null;
  postal_code: string | null;
  city: string | null;
  country_code: string;
  email: string | null;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  notes: string | null;
}

interface StoreDataFile {
  name: string;
  slug: string;
  website_url: string | null;
  description: string | null;
  country_code: string;
  locations: StoreLocationEntry[];
}

function quote(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlString(value: string | null): string {
  return value === null ? 'NULL' : quote(value);
}

function sqlNumber(value: number | null): string {
  return value === null ? 'NULL' : String(value);
}

function mapDiscType(displayType: string | null, file: string, discName: string): string | null {
  if (displayType === null) return null;
  const mapped = DISC_TYPE_MAP[displayType];
  if (mapped === undefined) {
    throw new Error(
      `Unknown disc type "${displayType}" in ${file} (disc "${discName}"). ` +
        `Allowed: ${Object.keys(DISC_TYPE_MAP).join(', ')}`,
    );
  }
  return mapped;
}

const dataDir = path.join(import.meta.dirname, '..', '..', 'data', 'discs');
const storesDataDir = path.join(import.meta.dirname, '..', '..', 'data', 'stores');

export async function generateSeedQueries(): Promise<string[]> {
  const files = (await fs.readdir(dataDir))
    .filter((f) => f.endsWith('.json'))
    .sort();

  const queries: string[] = [
    'TRUNCATE discs, plastics, manufacturers RESTART IDENTITY CASCADE;',
    'TRUNCATE store_locations, stores RESTART IDENTITY CASCADE;',
  ];

  for (const file of files) {
    const raw = await fs.readFile(path.join(dataDir, file), 'utf8');
    const data: DiscDataFile = JSON.parse(raw);
    const manufacturer = RENAMES[data.manufacturer] ?? data.manufacturer;
    const m = quote(manufacturer);

    queries.push(`INSERT INTO manufacturers (name) VALUES (${m});`);

    if (data.plastics && data.plastics.length > 0) {
      const values = data.plastics
        .map(
          (p) =>
            `((SELECT id FROM manufacturers WHERE name = ${m}), ${quote(p)})`,
        )
        .join(',\n  ');
      queries.push(
        `INSERT INTO plastics (manufacturer_id, name) VALUES\n  ${values};`,
      );
    }

    if (data.discs && data.discs.length > 0) {
      const values = data.discs
        .map((d) => {
          const type = sqlString(mapDiscType(d.type, file, d.name));
          return (
            `(${quote(d.name)}, ` +
            `${type}::disc_type, ` +
            `(SELECT id FROM manufacturers WHERE name = ${m}), ` +
            `${sqlNumber(d.speed)}, ${sqlNumber(d.glide)}, ${sqlNumber(d.turn)}, ${sqlNumber(d.fade)})`
          );
        })
        .join(',\n  ');
      queries.push(
        `INSERT INTO discs (name, type, manufacturer_id, speed, glide, turn, fade) VALUES\n  ${values};`,
      );
    }
  }

  const storeFiles = (await fs.readdir(storesDataDir))
    .filter((f) => f.endsWith('.json'))
    .sort();

  for (const file of storeFiles) {
    const raw = await fs.readFile(path.join(storesDataDir, file), 'utf8');
    const store: StoreDataFile = JSON.parse(raw);
    const slug = quote(store.slug);

    queries.push(
      `INSERT INTO stores (name, slug, website_url, description, country_code) VALUES (` +
        `${quote(store.name)}, ${slug}, ${sqlString(store.website_url)}, ` +
        `${sqlString(store.description)}, ${quote(store.country_code)});`,
    );

    if (store.locations.length === 0) continue;

    const values = store.locations
      .map(
        (loc) =>
          `((SELECT id FROM stores WHERE slug = ${slug}), ` +
          `${sqlString(loc.name)}, ${quote(loc.location_type)}::store_location_type, ` +
          `${sqlString(loc.url)}, ${sqlString(loc.street_address)}, ` +
          `${sqlString(loc.postal_code)}, ${sqlString(loc.city)}, ` +
          `${quote(loc.country_code)}, ${sqlString(loc.email)}, ${sqlString(loc.phone)}, ` +
          `${sqlNumber(loc.latitude)}, ${sqlNumber(loc.longitude)}, ${sqlString(loc.notes)})`,
      )
      .join(',\n  ');

    queries.push(
      `INSERT INTO store_locations (` +
        `store_id, name, location_type, url, street_address, postal_code, city, ` +
        `country_code, email, phone, latitude, longitude, notes` +
        `) VALUES\n  ${values};`,
    );
  }

  return queries;
}

const isMain =
  process.argv[1] !== undefined &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);

if (isMain) {
  const queries = await generateSeedQueries();
  console.log(queries.join('\n\n'));
}
