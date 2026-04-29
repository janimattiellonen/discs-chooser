import * as stylex from '@stylexjs/stylex';

import type { ChatMessage } from '../../features/disc-query/chat';
import type { AskResult } from '../../features/disc-query/types';
import { MatchList } from './MatchList';

type ConversationProps = {
  messages: ChatMessage[];
  latestResult: AskResult | null;
  pending: boolean;
};

export function Conversation({ messages, latestResult, pending }: ConversationProps) {
  const lastAssistantIdx = findLastIndex(messages, (m) => m.role === 'assistant');

  return (
    <section {...stylex.props(styles.wrap)} aria-live="polite">
      {messages.map((message, index) => {
        const isLatestAssistant = index === lastAssistantIdx;
        return (
          <article
            key={index}
            {...stylex.props(
              styles.turn,
              message.role === 'user' ? styles.userTurn : styles.assistantTurn,
            )}
          >
            <span
              {...stylex.props(
                styles.role,
                message.role === 'assistant' && styles.roleAssistant,
              )}
            >
              {message.role === 'user' ? 'You' : 'Field Guide'}
            </span>
            <p {...stylex.props(styles.content)}>{message.content}</p>
            {isLatestAssistant && latestResult !== null && (
              <MatchList result={latestResult} />
            )}
          </article>
        );
      })}

      {pending && (
        <p {...stylex.props(styles.pending)} aria-live="polite">
          Thinking…
        </p>
      )}
    </section>
  );
}

function findLastIndex<T>(arr: T[], predicate: (value: T) => boolean): number {
  for (let i = arr.length - 1; i >= 0; i--) {
    if (predicate(arr[i]!)) return i;
  }
  return -1;
}

const styles = stylex.create({
  wrap: {
    width: '100%',
    maxWidth: 720,
    display: 'grid',
    rowGap: 24,
  },
  turn: {
    display: 'grid',
    rowGap: 8,
    paddingBlock: 16,
    borderTopStyle: 'solid',
    borderTopWidth: 1,
    borderColor: '#2a3530',
  },
  userTurn: {},
  assistantTurn: {},
  role: {
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
  roleAssistant: {
    color: '#d8ff3a',
  },
  content: {
    margin: 0,
    fontFamily:
      '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    fontSize: 18,
    lineHeight: 1.55,
    fontWeight: 300,
    color: '#f5efe1',
    whiteSpace: 'pre-wrap',
  },
  pending: {
    margin: 0,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
});
