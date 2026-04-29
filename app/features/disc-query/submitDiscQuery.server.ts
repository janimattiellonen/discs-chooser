import { db } from '../../db/db.server';
import { askAboutDiscs } from './askAboutDiscs.server';
import {
  MAX_QUESTION_LENGTH,
  QUESTION_FIELD,
  type DiscQueryActionResult,
} from './discQueryAction';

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
    const message = error instanceof Error ? error.message : 'Unknown error';
    return { ok: false, error: `Failed to answer question: ${message}` };
  }
}
