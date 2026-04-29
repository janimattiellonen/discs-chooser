import OpenAI from 'openai';

import type { ChatMessage } from './chat';

const baseURL = process.env.GROQ_BASE_URL ?? 'https://api.groq.com/openai/v1';
const model = process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile';

export class LlmError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status: number | undefined) {
    super(message);
    this.name = 'LlmError';
    this.status = status;
  }
}

let cachedClient: OpenAI | null = null;

function getClient(): OpenAI {
  if (cachedClient !== null) return cachedClient;

  const apiKey = process.env.GROQ_API_KEY;
  if (apiKey === undefined || apiKey === '') {
    throw new Error('GROQ_API_KEY environment variable is not set');
  }

  cachedClient = new OpenAI({ apiKey, baseURL });
  return cachedClient;
}

export interface ChatParams {
  systemPrompt: string;
  userMessage: string;
  history?: ChatMessage[];
  jsonMode?: boolean;
  temperature?: number;
}

export async function chatComplete(params: ChatParams): Promise<string> {
  const {
    systemPrompt,
    userMessage,
    history = [],
    jsonMode = false,
    temperature = 0.2,
  } = params;

  let completion;
  try {
    completion = await getClient().chat.completions.create({
      model,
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
}
