import { db } from '../../db/db.server';
import { logger } from '../../logger.server';
import { askAboutDiscs } from './askAboutDiscs.server';
import {
  MAX_QUESTION_LENGTH,
  QUESTION_FIELD,
  type DiscQueryActionResult,
} from './discQueryAction';
import { LlmError } from './llmClient.server';

const RATE_LIMIT_MESSAGE =
  "We've hit our daily AI usage limit. Please try again later.";
const GENERIC_ERROR_MESSAGE =
  "Sorry, we couldn't answer that right now. Please try again in a moment.";

export async function submitDiscQuery(formData: FormData): Promise<DiscQueryActionResult> {
  const raw = formData.get(QUESTION_FIELD);

  if (typeof raw !== 'string') {
    return { ok: false, error: 'Question is required.' };
  }

  const question = raw.trim();

  if (question.length === 0) {
    return { ok: false, error: 'Please describe your shot.' };
  }

  if (question.length > MAX_QUESTION_LENGTH) {
    return {
      ok: false,
      error: `Question is too long (max ${MAX_QUESTION_LENGTH} characters).`,
    };
  }

  try {
    const result = await askAboutDiscs(db, question);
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
