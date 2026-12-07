import type { ChatMessage } from './chat';

export interface ChatParams {
  systemPrompt: string;
  userMessage: string;
  history?: ChatMessage[];
  jsonMode?: boolean;
  /**
   * Honoured by OpenAI-compatible providers. Current Claude models reject it,
   * so the Anthropic adapter ignores it.
   */
  temperature?: number;
}

export interface LlmAdapter {
  chatComplete(params: ChatParams): Promise<string>;
}

export class LlmError extends Error {
  readonly status: number | undefined;

  constructor(message: string, status: number | undefined) {
    super(message);
    this.name = 'LlmError';
    this.status = status;
  }
}
