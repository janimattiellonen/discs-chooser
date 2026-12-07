import { createAnthropicAdapter } from './anthropicAdapter.server';
import type { ChatParams, LlmAdapter } from './llmTypes';
import { createOpenAiCompatibleAdapter } from './openAiCompatibleAdapter.server';

export { LlmError } from './llmTypes';
export type { ChatParams } from './llmTypes';

const PROVIDERS = ['groq', 'ollama', 'anthropic'] as const;
type LlmProvider = (typeof PROVIDERS)[number];

function isProvider(value: string): value is LlmProvider {
  return (PROVIDERS as readonly string[]).includes(value);
}

function requireEnv(name: string): string {
  const value = process.env[name];
  if (value === undefined || value === '') {
    throw new Error(`${name} environment variable is not set`);
  }
  return value;
}

// Settings are read on first use, not at import time, so scripts that load .env after
// their imports (e.g. ask.ts) still pick them up.
function createAdapter(): LlmAdapter {
  const provider = process.env.LLM_PROVIDER || 'groq';
  if (!isProvider(provider)) {
    throw new Error(`Unknown LLM_PROVIDER "${provider}". Use one of: ${PROVIDERS.join(', ')}`);
  }

  switch (provider) {
    case 'groq':
      return createOpenAiCompatibleAdapter({
        baseURL: process.env.GROQ_BASE_URL || 'https://api.groq.com/openai/v1',
        apiKey: requireEnv('GROQ_API_KEY'),
        model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
      });
    case 'ollama':
      return createOpenAiCompatibleAdapter({
        baseURL: process.env.OLLAMA_BASE_URL || 'http://localhost:11434/v1',
        // Ollama ignores the key, but the OpenAI SDK requires one.
        apiKey: 'ollama',
        model: process.env.OLLAMA_MODEL || 'qwen3.8:27b-mlx',
      });
    case 'anthropic':
      return createAnthropicAdapter({
        model: process.env.ANTHROPIC_MODEL || 'claude-opus-5-5',
      });
  }
}

let cachedAdapter: LlmAdapter | null = null;

export function chatComplete(params: ChatParams): Promise<string> {
  cachedAdapter ??= createAdapter();
  return cachedAdapter.chatComplete(params);
}
