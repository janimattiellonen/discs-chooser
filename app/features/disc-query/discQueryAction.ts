import type { AskResult } from './types';

export const QUESTION_FIELD = 'question';
export const MAX_QUESTION_LENGTH = 1000;

export type DiscQueryActionResult =
  | { ok: true; question: string; result: AskResult }
  | { ok: false; error: string };
