import * as stylex from '@stylexjs/stylex';

import type { AskResult } from '../../features/disc-query/types';

type MatchListProps = {
  result: AskResult;
};

export function MatchList({ result }: MatchListProps) {
  const { discs, plastics, fallbackUsed } = result;

  if (discs.length === 0 && plastics.length === 0) return null;

  return (
    <div {...stylex.props(styles.wrap)}>
      {fallbackUsed && (
        <p {...stylex.props(styles.note)}>
          No exact matches — showing the closest alternatives.
        </p>
      )}

      {discs.length > 0 && (
        <>
          <h2 {...stylex.props(styles.heading)}>
            Top matches ({discs.length})
          </h2>
          <ul {...stylex.props(styles.list)}>
            {discs.map((disc) => (
            <li
              key={`${disc.manufacturer}-${disc.name}`}
              {...stylex.props(styles.item)}
            >
              <span {...stylex.props(styles.itemName)}>{disc.name}</span>
              <span {...stylex.props(styles.itemMeta)}>
                {[disc.manufacturer, disc.type].filter(Boolean).join(' · ')}
              </span>
              <span {...stylex.props(styles.itemFlight)}>
                {formatFlight(disc.speed, disc.glide, disc.turn, disc.fade)}
              </span>
            </li>
            ))}
          </ul>
        </>
      )}

      {plastics.length > 0 && (
        <>
          <h2 {...stylex.props(styles.heading)}>
            Plastics ({plastics.length})
          </h2>
          <ul {...stylex.props(styles.list)}>
            {plastics.map((plastic) => (
            <li
              key={`${plastic.manufacturer}-${plastic.name}`}
              {...stylex.props(styles.item)}
            >
              <span {...stylex.props(styles.itemName)}>{plastic.name}</span>
              <span {...stylex.props(styles.itemMeta)}>{plastic.manufacturer}</span>
            </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function formatFlight(
  speed: number | null,
  glide: number | null,
  turn: number | null,
  fade: number | null,
) {
  const parts = [speed, glide, turn, fade];
  if (parts.every((p) => p === null)) return '';
  return parts.map((p) => (p === null ? '–' : p)).join(' / ');
}

const styles = stylex.create({
  wrap: {
    display: 'grid',
    rowGap: 16,
    marginTop: 16,
  },
  note: {
    margin: 0,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
  heading: {
    margin: 0,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    fontWeight: 500,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
  list: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'grid',
    rowGap: 8,
  },
  item: {
    display: 'grid',
    gridTemplateColumns: { default: '1fr', '@media (min-width: 640px)': '1fr auto auto' },
    columnGap: 16,
    rowGap: 4,
    alignItems: 'baseline',
    paddingBlock: 12,
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
    borderColor: '#2a3530',
  },
  itemName: {
    fontFamily:
      '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    fontSize: 20,
    fontWeight: 400,
    color: '#f5efe1',
  },
  itemMeta: {
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
  itemFlight: {
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 13,
    color: '#d8ff3a',
  },
});
