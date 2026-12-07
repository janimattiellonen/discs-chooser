import Anthropic from '@anthropic-ai/sdk';

import { type ChatParams, type LlmAdapter, LlmError } from './llmTypes';

export interface AnthropicConfig {
  model: string;
}

const MAX_TOKENS = 16_000;

const JSON_ONLY_INSTRUCTION =
  'Respond with a single JSON object only: ' +
  'no prose before or after it, and no Markdown code fences.';

// Models that accept server-side refusal fallbacks. If one of them declines a request,
// the API re-runs it on a fallback model in the same call. Other models (e.g. Haiku) don't
// accept the parameter. This is an explicit allowlist: any model ID not listed here (a newer
// model or a dated alias) runs without fallbacks, so add new fallback-capable IDs to it.
const MODELS_WITH_FALLBACKS = new Set([
  'claude-opus-5-5',
  'claude-opus-5',
  'claude-sonnet-5-5',
  'claude-fable-5-2',
  'claude-fable-5-1',
]);

function stripCodeFence(text: string): string {
  const match = /^```(?:json)?\s*([\s\S]*?)\s*```$/.exec(text.trim());
  return match ? match[1] : text;
}

/**
 * Claude via the native Messages API. Credentials come from ANTHROPIC_API_KEY or an
 * `ant auth login` profile.
 */
export function createAnthropicAdapter(config: AnthropicConfig): LlmAdapter {
  const client = new Anthropic();
  const fallbacks = MODELS_WITH_FALLBACKS.has(config.model)
    ? { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' as const }
    : {};

  return {
    async chatComplete(params: ChatParams): Promise<string> {
      const { systemPrompt, userMessage, history = [], jsonMode = false } = params;

      let response;
      try {
        response = await client.beta.messages.create({
          model: config.model,
          max_tokens: MAX_TOKENS,
          system: jsonMode ? `${systemPrompt}\n\n${JSON_ONLY_INSTRUCTION}` : systemPrompt,
          messages: [
            ...history.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage },
          ],
          // Filter extraction is a simple classification task; low effort keeps it fast.
          ...(jsonMode ? { output_config: { effort: 'low' as const } } : {}),
          ...fallbacks,
        });
      } catch (error) {
        if (error instanceof Anthropic.APIError) {
          throw new LlmError(error.message, error.status);
        }
        throw error;
      }

      if (response.stop_reason === 'refusal') {
        throw new LlmError(
          `Claude declined the request (${response.stop_details?.category ?? 'no category'})`,
          undefined,
        );
      }

      if (response.stop_reason === 'max_tokens') {
        throw new LlmError(
          `Claude's reply was truncated at the ${MAX_TOKENS}-token limit`,
          undefined,
        );
      }

      const text = response.content
        .flatMap((block) => (block.type === 'text' ? [block.text] : []))
        .join('');
      if (text === '') {
        throw new Error('LLM returned empty response');
      }
      return jsonMode ? stripCodeFence(text) : text;
    },
  };
}
