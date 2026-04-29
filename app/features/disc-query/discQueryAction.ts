import type { ChatMessage } from './chat';
import type { AskResult } from './types';

export const MAX_QUESTION_LENGTH = 1000;

export interface DiscQueryRequestBody {
  question: string;
  history: ChatMessage[];
}

export type DiscQueryActionResult =
  | { ok: true; question: string; result: AskResult }
  | { ok: false; error: string };
