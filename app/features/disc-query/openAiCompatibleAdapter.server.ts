import OpenAI from 'openai';

import { type ChatParams, type LlmAdapter, LlmError } from './llmTypes';

export interface OpenAiCompatibleConfig {
  baseURL: string;
  apiKey: string;
  model: string;
}

/** Any OpenAI-compatible chat endpoint: Groq, a local Ollama, etc. */
export function createOpenAiCompatibleAdapter(config: OpenAiCompatibleConfig): LlmAdapter {
  const client = new OpenAI({ apiKey: config.apiKey, baseURL: config.baseURL });

  return {
    async chatComplete(params: ChatParams): Promise<string> {
      const {
        systemPrompt,
        userMessage,
        history = [],
        jsonMode = false,
        temperature = 0.2,
      } = params;

      let completion;
      try {
        completion = await client.chat.completions.create({
          model: config.model,
          temperature,
          messages: [
            { role: 'system', content: systemPrompt },
            ...history.map((m) => ({ role: m.role, content: m.content })),
            { role: 'user', content: userMessage },
          ],
          ...(jsonMode ? { response_format: { type: 'json_object' as const } } : {}),
        });
      } catch (error) {
        if (error instanceof OpenAI.APIError) {
          throw new LlmError(error.message, error.status);
        }
        throw error;
      }

      const content = completion.choices[0]?.message.content;
      if (content === null || content === undefined || content === '') {
        throw new Error('LLM returned empty response');
      }
      return content;
    },
  };
}
