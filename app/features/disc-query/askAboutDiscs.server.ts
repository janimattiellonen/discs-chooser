import type { Kysely } from 'kysely';

import type { Database } from '../../db/types';
import { answerQuestion } from './answerQuestion.server';
import type { ChatMessage } from './chat';
import { extractFilters } from './extractFilters.server';
import { queryDiscs } from './queryDiscs.server';
import { queryDiscsByName } from './queryDiscsByName.server';
import { queryAllPlastics, queryPlasticsByTier } from './queryPlastics.server';
import { queryStores } from './queryStores.server';
import { resolveManufacturer } from './resolveManufacturer.server';
import type {
  AskResult,
  DiscFilters,
  DiscMatch,
  PlasticMatch,
  StoreMatch,
} from './types';

export type { AskResult };

const NO_STORES_ANSWER =
  "We don't have any disc golf stores on file yet.";

function buildStoresAnswer(stores: StoreMatch[]): string {
  if (stores.length === 0) return NO_STORES_ANSWER;
  const totalLocations = stores.reduce((sum, s) => sum + s.locations.length, 0);
  const storeWord = stores.length === 1 ? 'store' : 'stores';
  const locationWord = totalLocations === 1 ? 'location' : 'locations';
  return `Here ${stores.length === 1 ? 'is' : 'are'} ${stores.length} disc golf ${storeWord} (${totalLocations} ${locationWord}). Tap a phone number to call, an email to send a message, or a map link to open Google Maps.`;
}

function normalizeFilters(filters: DiscFilters): DiscFilters {
  if (filters.intent === 'describe_discs' && filters.disc_names === null) {
    return { ...filters, intent: 'recommend_discs' };
  }
  return filters;
}

export async function askAboutDiscs(
  db: Kysely<Database>,
  userMessage: string,
  history: ChatMessage[] = [],
): Promise<AskResult> {
  let filters = normalizeFilters(await extractFilters(userMessage, history));

  if (filters.manufacturer !== null) {
    const canonical = await resolveManufacturer(db, filters.manufacturer);
    if (canonical !== null) {
      filters = { ...filters, manufacturer: canonical };
    }
  }

  let discs: DiscMatch[] = [];
  let plastics: PlasticMatch[] = [];
  let stores: StoreMatch[] = [];
  let fallbackUsed = false;

  if (filters.intent === 'find_stores') {
    stores = await queryStores(db);
    return {
      filters,
      discs,
      plastics,
      stores,
      fallbackUsed,
      answer: buildStoresAnswer(stores),
    };
  }

  if (filters.intent === 'describe_plastics') {
    if (filters.manufacturer !== null) {
      if (filters.plastic_tier !== null) {
        plastics = await queryPlasticsByTier(db, {
          manufacturer: filters.manufacturer,
          tier: filters.plastic_tier,
        });
      } else {
        plastics = await queryAllPlastics(db, filters.manufacturer);
      }
    }
  } else if (filters.intent === 'describe_discs' && filters.disc_names !== null) {
    discs = await queryDiscsByName(db, {
      names: filters.disc_names,
      manufacturer: filters.manufacturer,
    });
  } else {
    discs = await queryDiscs(db, { filters });
    if (
      discs.length === 0 &&
      (filters.stability !== null || filters.use_case !== null)
    ) {
      discs = await queryDiscs(db, { filters, ignoreSoftFilters: true });
      fallbackUsed = discs.length > 0;
    }

    if (filters.plastic_tier !== null && filters.manufacturer !== null) {
      plastics = await queryPlasticsByTier(db, {
        manufacturer: filters.manufacturer,
        tier: filters.plastic_tier,
      });
    }
  }

  const answer = await answerQuestion({
    intent: filters.intent,
    userMessage,
    history,
    discs,
    plastics,
    fallbackUsed,
  });

  return { filters, discs, plastics, stores, fallbackUsed, answer };
}
