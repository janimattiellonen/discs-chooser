import * as stylex from '@stylexjs/stylex';

import type {
  AskResult,
  StoreLocationMatch,
  StoreMatch,
} from '../../features/disc-query/types';

type MatchListProps = {
  result: AskResult;
};

export function MatchList({ result }: MatchListProps) {
  const { discs, plastics, stores, fallbackUsed } = result;

  if (discs.length === 0 && plastics.length === 0 && stores.length === 0) {
    return null;
  }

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

      {stores.length > 0 && (
        <>
          <h2 {...stylex.props(styles.heading)}>
            Stores ({stores.length})
          </h2>
          <ul {...stylex.props(styles.storeList)}>
            {stores.map((store) => (
              <li key={store.name} {...stylex.props(styles.storeItem)}>
                <StoreCard store={store} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function StoreCard({ store }: { store: StoreMatch }) {
  return (
    <article {...stylex.props(styles.storeCard)}>
      <header {...stylex.props(styles.storeHeader)}>
        <h3 {...stylex.props(styles.storeName)}>{store.name}</h3>
        {store.websiteUrl !== null && (
          <a
            {...stylex.props(styles.storeWebsite)}
            href={store.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {formatHostname(store.websiteUrl)}
          </a>
        )}
      </header>

      {store.locations.length > 0 && (
        <ul {...stylex.props(styles.locationList)}>
          {store.locations.map((location, idx) => (
            <li
              key={location.name ?? `${location.city ?? 'loc'}-${idx}`}
              {...stylex.props(styles.locationItem)}
            >
              <LocationDetails location={location} />
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function LocationDetails({ location }: { location: StoreLocationMatch }) {
  const fullAddress = formatAddress(location);
  const mapsUrl = fullAddress !== null ? buildMapsUrl(fullAddress) : null;

  return (
    <div {...stylex.props(styles.location)}>
      {location.name !== null && (
        <p {...stylex.props(styles.locationName)}>{location.name}</p>
      )}

      {fullAddress !== null && (
        <p {...stylex.props(styles.address)}>{fullAddress}</p>
      )}

      <div {...stylex.props(styles.contactRow)}>
        {location.phone !== null && (
          <a
            {...stylex.props(styles.contactLink)}
            href={`tel:${normalizePhone(location.phone)}`}
            aria-label={`Call ${location.phone}`}
          >
            {location.phone}
          </a>
        )}

        {location.email !== null && (
          <a
            {...stylex.props(styles.contactLink)}
            href={`mailto:${location.email}`}
            aria-label={`Email ${location.email}`}
          >
            {location.email}
          </a>
        )}

        {mapsUrl !== null && (
          <a
            {...stylex.props(styles.contactLink)}
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open ${fullAddress} in Google Maps`}
          >
            View on Google Maps
          </a>
        )}
      </div>
    </div>
  );
}

function formatAddress(location: StoreLocationMatch): string | null {
  const cityLine = [location.postalCode, location.city]
    .filter((p): p is string => p !== null && p.length > 0)
    .join(' ');
  const parts = [location.streetAddress, cityLine].filter(
    (p) => p !== null && p.length > 0,
  );
  return parts.length > 0 ? parts.join(', ') : null;
}

function buildMapsUrl(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
}

function normalizePhone(phone: string): string {
  return phone.replace(/[^\d+]/g, '');
}

function formatHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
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
  storeList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'grid',
    rowGap: 16,
  },
  storeItem: {
    margin: 0,
  },
  storeCard: {
    display: 'grid',
    rowGap: 12,
    paddingBlock: 16,
    paddingInline: 16,
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: '#2a3530',
    borderRadius: 8,
    backgroundColor: '#141a16',
  },
  storeHeader: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: 16,
    rowGap: 4,
  },
  storeName: {
    margin: 0,
    fontFamily:
      '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    fontSize: 22,
    fontWeight: 400,
    color: '#f5efe1',
  },
  storeWebsite: {
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    letterSpacing: '0.12em',
    color: '#d8ff3a',
    textDecoration: { default: 'none', ':hover': 'underline' },
    outlineStyle: { default: null, ':focus-visible': 'solid' },
    outlineWidth: { default: null, ':focus-visible': 2 },
    outlineColor: { default: null, ':focus-visible': '#d8ff3a' },
    outlineOffset: { default: null, ':focus-visible': 2 },
  },
  locationList: {
    listStyle: 'none',
    margin: 0,
    padding: 0,
    display: 'grid',
    rowGap: 12,
  },
  locationItem: {
    paddingTop: { default: 12, ':first-child': 0 },
    borderTopStyle: 'solid',
    borderTopWidth: { default: 1, ':first-child': 0 },
    borderColor: '#2a3530',
  },
  location: {
    display: 'grid',
    rowGap: 6,
  },
  locationName: {
    margin: 0,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
  address: {
    margin: 0,
    fontFamily:
      '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    fontSize: 16,
    lineHeight: 1.4,
    color: '#f5efe1',
  },
  contactRow: {
    display: 'flex',
    flexWrap: 'wrap',
    columnGap: 16,
    rowGap: 8,
    marginTop: 4,
  },
  contactLink: {
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 13,
    color: '#d8ff3a',
    textDecoration: 'none',
    borderBottomStyle: 'solid',
    borderBottomWidth: 1,
    borderColor: {
      default: 'rgba(216, 255, 58, 0.3)',
      ':hover': '#d8ff3a',
      ':focus-visible': 'transparent',
    },
    paddingBottom: 1,
    outlineStyle: { default: null, ':focus-visible': 'solid' },
    outlineWidth: { default: null, ':focus-visible': 2 },
    outlineColor: { default: null, ':focus-visible': '#d8ff3a' },
    outlineOffset: { default: null, ':focus-visible': 2 },
  },
});
