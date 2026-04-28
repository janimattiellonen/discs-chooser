import type { Kysely } from 'kysely';

import type { Database } from '../../db/types';
import { answerQuestion } from './answerQuestion.server';
import { extractFilters } from './extractFilters.server';
import { queryDiscs } from './queryDiscs.server';
import { queryDiscsByName } from './queryDiscsByName.server';
import { queryAllPlastics, queryPlasticsByTier } from './queryPlastics.server';
import type { DiscFilters, DiscMatch, PlasticMatch } from './types';

export interface AskResult {
  filters: DiscFilters;
  discs: DiscMatch[];
  plastics: PlasticMatch[];
  fallbackUsed: boolean;
  answer: string;
}

export async function askAboutDiscs(
  db: Kysely<Database>,
  userMessage: string,
): Promise<AskResult> {
  const filters = await extractFilters(userMessage);

  let discs: DiscMatch[] = [];
  let plastics: PlasticMatch[] = [];
  let fallbackUsed = false;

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
  } else if (filters.intent === 'describe_discs') {
    if (filters.disc_names !== null) {
      discs = await queryDiscsByName(db, {
        names: filters.disc_names,
        manufacturer: filters.manufacturer,
      });
    }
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
    discs,
    plastics,
    fallbackUsed,
  });

  return { filters, discs, plastics, fallbackUsed, answer };
}
