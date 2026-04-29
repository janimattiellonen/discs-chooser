import * as stylex from '@stylexjs/stylex';
import { useEffect, useRef, useState } from 'react';
import { useFetcher } from 'react-router';

import type { ChatMessage } from '../../features/disc-query/chat';
import type { DiscQueryActionResult } from '../../features/disc-query/discQueryAction';
import type { AskResult } from '../../features/disc-query/types';
import { Button } from '../../ui/Button';
import { Textarea } from '../../ui/Textarea';
import { Conversation } from './Conversation';

const EXAMPLE_QUERY =
  'Suggest me an overstable fairway driver in premium plastic for headwind shots around 250 ft. I throw forehand and prefer something stable to slightly overstable.';

const FOLLOWUP_PLACEHOLDER =
  'Ask a follow-up — e.g. "more understable" or "what about Star plastic?"';

export function HomePage() {
  const fetcher = useFetcher<DiscQueryActionResult>();
  const isSubmitting = fetcher.state !== 'idle';

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [latestResult, setLatestResult] = useState<AskResult | null>(null);
  const [pendingQuestion, setPendingQuestion] = useState<string | null>(null);
  const lastDataRef = useRef<DiscQueryActionResult | undefined>(undefined);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (fetcher.state !== 'idle') return;
    if (fetcher.data === undefined) return;
    if (fetcher.data === lastDataRef.current) return;
    lastDataRef.current = fetcher.data;

    if (fetcher.data.ok && pendingQuestion !== null) {
      const userTurn: ChatMessage = { role: 'user', content: pendingQuestion };
      const assistantTurn: ChatMessage = {
        role: 'assistant',
        content: fetcher.data.result.answer,
      };
      setMessages((prev) => [...prev, userTurn, assistantTurn]);
      setLatestResult(fetcher.data.result);
      formRef.current?.reset();
    }
    setPendingQuestion(null);
  }, [fetcher.state, fetcher.data, pendingQuestion]);

  const visibleMessages =
    pendingQuestion !== null
      ? [...messages, { role: 'user' as const, content: pendingQuestion }]
      : messages;

  const errorMessage =
    fetcher.data && !fetcher.data.ok ? fetcher.data.error : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    const formData = new FormData(event.currentTarget);
    const question = String(formData.get('question') ?? '').trim();
    if (question.length === 0) return;

    setPendingQuestion(question);
    fetcher.submit(
      { question, history: messages },
      { method: 'post', encType: 'application/json' },
    );
  }

  const hasConversation = visibleMessages.length > 0;

  return (
    <main {...stylex.props(styles.main)}>
      {hasConversation && (
        <Conversation
          messages={visibleMessages}
          latestResult={latestResult}
          pending={isSubmitting}
        />
      )}

      <form ref={formRef} onSubmit={handleSubmit} {...stylex.props(styles.form)}>
        {!hasConversation && (
          <p {...stylex.props(styles.info)}>
            Describe the shot in your own words and we&apos;ll surface discs that match.
          </p>
        )}

        <Textarea
          name="question"
          label={hasConversation ? 'Ask a follow-up' : 'Describe your shot'}
          placeholder={hasConversation ? FOLLOWUP_PLACEHOLDER : EXAMPLE_QUERY}
          rows={hasConversation ? 3 : 6}
          disabled={isSubmitting}
          required
        />

        {errorMessage !== null && (
          <p {...stylex.props(styles.error)} role="alert">
            {errorMessage}
          </p>
        )}

        <div {...stylex.props(styles.actions)}>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Searching…' : hasConversation ? 'Ask' : 'Submit query'}
          </Button>
        </div>
      </form>
    </main>
  );
}

const styles = stylex.create({
  main: {
    minHeight: '100vh',
    backgroundColor: '#0e1410',
    color: '#f5efe1',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingInline: { default: 24, '@media (min-width: 768px)': 56 },
    paddingTop: { default: 64, '@media (min-width: 768px)': 96 },
    paddingBottom: 64,
    rowGap: 32,
    boxSizing: 'border-box',
  },
  form: {
    width: '100%',
    maxWidth: 720,
    display: 'grid',
    rowGap: 28,
  },
  info: {
    margin: 0,
    fontFamily:
      '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    fontSize: 18,
    lineHeight: 1.5,
    fontWeight: 300,
    color: '#c7cec6',
  },
  error: {
    margin: 0,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: '#ff7a59',
  },
  actions: {
    display: 'flex',
    justifyContent: 'flex-end',
  },
});
