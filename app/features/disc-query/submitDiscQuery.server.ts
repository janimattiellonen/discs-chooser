import { db } from '../../db/db.server';
import { logger } from '../../logger.server';
import { askAboutDiscs } from './askAboutDiscs.server';
import {
  MAX_HISTORY_CHARS,
  MAX_HISTORY_MESSAGES,
  type ChatMessage,
} from './chat';
import {
  MAX_QUESTION_LENGTH,
  type DiscQueryActionResult,
  type DiscQueryRequestBody,
} from './discQueryAction';
import { LlmError } from './llmClient.server';

const RATE_LIMIT_MESSAGE =
  "We've hit our daily AI usage limit. Please try again later.";
const GENERIC_ERROR_MESSAGE =
  "Sorry, we couldn't answer that right now. Please try again in a moment.";

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as { role?: unknown; content?: unknown };
  return (
    (v.role === 'user' || v.role === 'assistant') &&
    typeof v.content === 'string' &&
    v.content.length > 0
  );
}

function parseBody(raw: unknown): DiscQueryRequestBody | null {
  if (typeof raw !== 'object' || raw === null) return null;
  const body = raw as { question?: unknown; history?: unknown };
  if (typeof body.question !== 'string') return null;
  const history = Array.isArray(body.history) ? body.history.filter(isChatMessage) : [];
  return { question: body.question, history };
}

function truncateHistory(history: ChatMessage[]): ChatMessage[] {
  const trimmed = history.slice(-MAX_HISTORY_MESSAGES);
  let total = trimmed.reduce((sum, m) => sum + m.content.length, 0);
  while (trimmed.length > 0 && total > MAX_HISTORY_CHARS) {
    const removed = trimmed.shift();
    if (removed === undefined) break;
    total -= removed.content.length;
  }
  return trimmed;
}

export async function submitDiscQuery(request: Request): Promise<DiscQueryActionResult> {
  let raw: unknown;
  try {
    raw = await request.json();
  } catch {
    return { ok: false, error: 'Request body must be JSON.' };
  }

  const body = parseBody(raw);
  if (body === null) {
    return { ok: false, error: 'Question is required.' };
  }

  const question = body.question.trim();

  if (question.length === 0) {
    return { ok: false, error: 'Please describe your shot.' };
  }

  if (question.length > MAX_QUESTION_LENGTH) {
    return {
      ok: false,
      error: `Question is too long (max ${MAX_QUESTION_LENGTH} characters).`,
    };
  }

  const history = truncateHistory(body.history);

  try {
    const result = await askAboutDiscs(db, question, history);
    return { ok: true, question, result };
  } catch (error) {
    if (error instanceof LlmError) {
      logger.error(
        { err: error, status: error.status },
        'disc-query: LLM request failed',
      );
      if (error.status === 429) {
        return { ok: false, error: RATE_LIMIT_MESSAGE };
      }
    } else {
      logger.error({ err: error }, 'disc-query: failed to answer question');
    }
    return { ok: false, error: GENERIC_ERROR_MESSAGE };
  }
}
