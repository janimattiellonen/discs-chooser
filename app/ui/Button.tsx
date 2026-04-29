import * as stylex from '@stylexjs/stylex';
import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'ghost';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
  trailingIcon?: ReactNode;
};

export function Button({
  children,
  variant = 'primary',
  trailingIcon,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      {...rest}
      {...stylex.props(styles.base, variant === 'primary' ? styles.primary : styles.ghost)}
    >
      <span {...stylex.props(styles.label)}>{children}</span>
      <span {...stylex.props(styles.iconWrap)} aria-hidden="true">
        <span {...stylex.props(styles.iconSlide)}>
          {trailingIcon ?? <DefaultArrow />}
          {trailingIcon ?? <DefaultArrow />}
        </span>
      </span>
    </button>
  );
}

function DefaultArrow() {
  return (
    <svg
      width="22"
      height="14"
      viewBox="0 0 22 14"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...stylex.props(styles.arrowSvg)}
    >
      <path
        d="M1 7H21M21 7L15 1M21 7L15 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  );
}

const styles = stylex.create({
  base: {
    position: 'relative',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 24,
    paddingBlock: 18,
    paddingInline: 28,
    minWidth: 240,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 12,
    fontWeight: 500,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    cursor: 'pointer',
    borderTopWidth: 1,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
    borderStyle: 'solid',
    borderRadius: 0,
    transitionProperty: 'background-color, color, border-color',
    transitionDuration: '320ms',
    transitionTimingFunction: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
    overflow: 'hidden',
    outlineStyle: 'none',
  },
  primary: {
    '--btn-icon-translate': {
      default: '0px',
      ':hover': '-26px',
      ':focus-visible': '-26px',
    },
    backgroundColor: {
      default: '#d8ff3a',
      ':hover': '#0e1410',
      ':focus-visible': '#0e1410',
    },
    color: {
      default: '#0e1410',
      ':hover': '#d8ff3a',
      ':focus-visible': '#d8ff3a',
    },
    borderColor: '#d8ff3a',
    boxShadow: {
      default: 'none',
      ':focus-visible': '0 0 0 4px rgba(216, 255, 58, 0.18)',
    },
  },
  ghost: {
    '--btn-icon-translate': {
      default: '0px',
      ':hover': '-26px',
      ':focus-visible': '-26px',
    },
    backgroundColor: {
      default: 'transparent',
      ':hover': '#f5efe1',
    },
    color: {
      default: '#f5efe1',
      ':hover': '#0e1410',
    },
    borderColor: '#f5efe1',
  },
  label: {
    position: 'relative',
    zIndex: 1,
  },
  iconWrap: {
    position: 'relative',
    display: 'inline-flex',
    width: 22,
    height: 14,
    overflow: 'hidden',
  },
  iconSlide: {
    display: 'inline-flex',
    flexDirection: 'column',
    rowGap: 12,
    transform: 'translateY(var(--btn-icon-translate))',
    transitionProperty: 'transform',
    transitionDuration: '420ms',
    transitionTimingFunction: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  },
  arrowSvg: {
    flexShrink: 0,
  },
});
