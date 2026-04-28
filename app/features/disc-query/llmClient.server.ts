import OpenAI from 'openai';

const baseURL = process.env.GROQ_BASE_URL ?? 'https://api.groq.com/openai/v1';
const model = process.env.GROQ_MODEL ?? 'llama-3.3-70b-versatile';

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
  jsonMode?: boolean;
  temperature?: number;
}

export async function chatComplete(params: ChatParams): Promise<string> {
  const { systemPrompt, userMessage, jsonMode = false, temperature = 0.2 } = params;

  const completion = await getClient().chat.completions.create({
    model,
    temperature,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ],
    ...(jsonMode ? { response_format: { type: 'json_object' as const } } : {}),
  });

  const content = completion.choices[0]?.message.content;
  if (content === null || content === undefined || content === '') {
    throw new Error('LLM returned empty response');
  }
  return content;
}
