import * as stylex from '@stylexjs/stylex';
import { useFetcher } from 'react-router';

import {
  QUESTION_FIELD,
  type DiscQueryActionResult,
} from '../../features/disc-query/discQueryAction';
import { Button } from '../../ui/Button';
import { Textarea } from '../../ui/Textarea';
import { QueryResult } from './QueryResult';

const EXAMPLE_QUERY =
  'Suggest me an overstable fairway driver in premium plastic for headwind shots around 250 ft. I throw forehand and prefer something stable to slightly overstable.';

export function HomePage() {
  const fetcher = useFetcher<DiscQueryActionResult>();
  const isSubmitting = fetcher.state !== 'idle';
  const data = fetcher.data;

  return (
    <main {...stylex.props(styles.main)}>
      <fetcher.Form method="post" {...stylex.props(styles.form)}>
        <p {...stylex.props(styles.info)}>
          Describe the shot in your own words and we&apos;ll surface discs that match.
        </p>

        <Textarea
          name={QUESTION_FIELD}
          label="Describe your shot"
          placeholder={EXAMPLE_QUERY}
          rows={6}
          disabled={isSubmitting}
          required
        />

        {data && !data.ok && (
          <p {...stylex.props(styles.error)} role="alert">
            {data.error}
          </p>
        )}

        <div {...stylex.props(styles.actions)}>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Searching…' : 'Submit query'}
          </Button>
        </div>
      </fetcher.Form>

      {data?.ok && <QueryResult result={data.result} />}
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
