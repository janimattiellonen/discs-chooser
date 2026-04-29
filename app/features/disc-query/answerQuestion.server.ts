import type { ChatMessage } from './chat';
import { chatComplete } from './llmClient.server';
import { PLASTICS_KNOWLEDGE } from './plasticsKnowledge';
import type { DiscMatch, PlasticMatch, QueryIntent } from './types';

const SYSTEM_PROMPT = `You are a disc golf advisor. Answer the user's question using ONLY the
disc and plastic data provided in the user message under "AVAILABLE DATA". Do not invent
discs, plastics, or flight numbers that are not in that data.

The "INTENT" line tells you what the user is primarily asking about:
- "recommend_discs": focus on the listed discs. Name each disc with its manufacturer
  and flight numbers ("speed/glide/turn/fade"), and briefly explain why each pick fits.
  Mention plastics only if the user asked about plastic.
  If no discs are listed, say so plainly and suggest how to broaden the query.
- "describe_discs": the user named specific disc(s) and wants info about them.
  Use the listed discs' flight numbers to answer. For overstability comparisons,
  remember that HIGHER fade and HIGHER turn (less negative) = more overstable.
  If a disc the user named is missing from AVAILABLE DATA, say so plainly — do not
  invent flight numbers for it.
- "describe_plastics": focus on the listed plastics. Describe what plastics the
  manufacturer offers (using the names in AVAILABLE DATA) and add useful context
  about each — durability, grip, when to choose them — drawing only on the plastics
  reference below. Do not recommend specific disc models unless the user asked.
  If no plastics are listed for the named manufacturer, say so plainly.

Plastics reference (use only what is relevant — do not paste the whole thing):

${PLASTICS_KNOWLEDGE}`;

export interface AnswerQuestionParams {
  intent: QueryIntent;
  userMessage: string;
  history: ChatMessage[];
  discs: DiscMatch[];
  plastics: PlasticMatch[];
  fallbackUsed: boolean;
}

function formatDiscs(discs: DiscMatch[]): string {
  if (discs.length === 0) return '(no matching discs found)';
  return discs
    .map((d) => {
      const flight = `${d.speed ?? '?'}/${d.glide ?? '?'}/${d.turn ?? '?'}/${d.fade ?? '?'}`;
      return `- ${d.manufacturer ?? 'Unknown'} ${d.name} — type: ${d.type ?? 'unknown'}, flight ${flight}`;
    })
    .join('\n');
}

function formatPlastics(plastics: PlasticMatch[]): string {
  if (plastics.length === 0) return '(no plastic information requested or available)';
  return plastics.map((p) => `- ${p.manufacturer} ${p.name}`).join('\n');
}

export async function answerQuestion(params: AnswerQuestionParams): Promise<string> {
  const { intent, userMessage, history, discs, plastics, fallbackUsed } = params;

  const context = `INTENT: ${intent}

AVAILABLE DATA

Matching discs (the only discs you may recommend):
${formatDiscs(discs)}

Matching plastics (the only plastics you may name):
${formatPlastics(plastics)}

${fallbackUsed ? 'NOTE: No discs matched all criteria. The list above is the closest match after relaxing soft filters (stability/use case). Mention this caveat in your answer.' : ''}

USER QUESTION:
${userMessage}`;

  return chatComplete({
    systemPrompt: SYSTEM_PROMPT,
    userMessage: context,
    history,
    temperature: 0.4,
  });
}
