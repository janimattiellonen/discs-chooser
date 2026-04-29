import * as stylex from '@stylexjs/stylex';
import { useId } from 'react';
import type { TextareaHTMLAttributes } from 'react';

type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> & {
  label?: string;
  index?: string;
  hint?: string;
  id?: string;
};

export function Textarea({
  label,
  index,
  hint,
  id,
  rows = 5,
  ...rest
}: TextareaProps) {
  const reactId = useId();
  const fieldId = id ?? reactId;

  return (
    <div {...stylex.props(styles.field)}>
      {(label || index) && (
        <div {...stylex.props(styles.labelRow)}>
          {index && <span {...stylex.props(styles.index)}>{index}</span>}
          {label && (
            <label htmlFor={fieldId} {...stylex.props(styles.label)}>
              {label}
            </label>
          )}
        </div>
      )}
      <div {...stylex.props(styles.wrap)}>
        <textarea
          id={fieldId}
          rows={rows}
          {...rest}
          {...stylex.props(styles.input)}
        />
      </div>
      {hint && <p {...stylex.props(styles.hint)}>{hint}</p>}
    </div>
  );
}

const styles = stylex.create({
  field: {
    display: 'flex',
    flexDirection: 'column',
    rowGap: 18,
    width: '100%',
  },
  labelRow: {
    display: 'flex',
    alignItems: 'baseline',
    columnGap: 18,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.22em',
    textTransform: 'uppercase',
    color: '#8a9489',
  },
  index: {
    color: '#d8ff3a',
    fontWeight: 600,
  },
  label: {
    display: 'inline-flex',
    alignItems: 'center',
    columnGap: 10,
    fontFamily: 'inherit',
    fontSize: 'inherit',
    letterSpacing: 'inherit',
    textTransform: 'inherit',
    color: 'inherit',
  },
  wrap: {
    position: 'relative',
    borderStyle: 'solid',
    borderWidth: 1,
    borderColor: {
      default: '#2a3530',
      ':focus-within': '#d8ff3a',
    },
    borderRadius: 2,
    transitionProperty: 'border-color',
    transitionDuration: '220ms',
    transitionTimingFunction: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
  },
  input: {
    display: 'block',
    width: '100%',
    minHeight: 160,
    paddingTop: 16,
    paddingRight: 16,
    paddingBottom: 16,
    paddingLeft: 16,
    boxSizing: 'border-box',
    backgroundColor: 'transparent',
    color: '#f5efe1',
    fontFamily:
      '"Fraunces", "Iowan Old Style", "Palatino Linotype", Palatino, Georgia, serif',
    fontSize: 26,
    lineHeight: 1.35,
    fontWeight: 300,
    fontStyle: 'normal',
    fontVariationSettings: '"opsz" 36, "SOFT" 50',
    letterSpacing: '-0.005em',
    borderTopStyle: 'none',
    borderRightStyle: 'none',
    borderBottomStyle: 'none',
    borderLeftStyle: 'none',
    outlineStyle: 'none',
    resize: 'vertical',
    caretColor: '#d8ff3a',
    '::placeholder': {
      color: '#5a6660',
      fontStyle: 'italic',
    },
    '::selection': {
      backgroundColor: '#d8ff3a',
      color: '#0e1410',
    },
  },
  hint: {
    margin: 0,
    fontFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    fontSize: 11,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
    color: '#5a6660',
  },
});
