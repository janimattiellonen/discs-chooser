export type ChatRole = 'user' | 'assistant';

export type ChatMessage = {
  role: ChatRole;
  content: string;
};

export const MAX_HISTORY_MESSAGES = 20;
export const MAX_HISTORY_CHARS = 50_000;
