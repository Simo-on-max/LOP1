import { useEffect, useState } from 'react';
import { THEORY } from '../data';
import { useStore } from '../store';

/* ---------- Icons (inline, 16px, stroke) ---------- */
const paths = {
  check: <path d="M3.5 8.5l3 3 6-7" />,
  lock: (
    <>
      <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" />
      <path d="M5.5 7V5a2.5 2.5 0 015 0v2" />
    </>
  ),
  flag: <path d="M4 14V2.5m0 0h7.5l-1.5 3 1.5 3H4" />,
  search: (
    <>
      <circle cx="7" cy="7" r="4.5" />
      <path d="M10.5 10.5L14 14" />
    </>
  ),
  plus: <path d="M8 3v10M3 8h10" />,
  x: <path d="M4 4l8 8M12 4l-8 8" />,
  book: <path d="M2.5 3.5c2-1 4-1 5.5.5 1.5-1.5 3.5-1.5 5.5-.5v9c-2-1-4-1-5.5.5-1.5-1.5-3.5-1.5-5.5-.5v-9zM8 4v9" />,
  reset: <path d="M3 8a5 5 0 105-5H5.5M5.5 3L7.5 1M5.5 3l2 2" />,
  sparkle: <path d="M8 2v4M8 10v4M2 8h4M10 8h4" />,
  chevron: <path d="M4 10l4-4 4 4" />,
  edit: <path d="M10.5 3l2.5 2.5L6 12.5 3 13l.5-3L10.5 3z" />,
  trash: <path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5" />,
  arrow: <path d="M3 8h10M9 4l4 4-4 4" />,
};

export function Icon({ name, size = 16, className = '' }) {
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

/* ---------- Two-step confirm (pop-up dialogs are blocked inside artifacts) ---------- */
export function ConfirmButton({ onConfirm, confirmLabel, className = '', children, ...rest }) {
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    if (!armed) return;
    const t = setTimeout(() => setArmed(false), 3500);
    return () => clearTimeout(t);
  }, [armed]);
  return (
    <button
      type="button"
      {...rest}
      className={`${className} ${armed ? 'is-armed' : ''}`}
      onClick={() => {
        if (armed) {
          setArmed(false);
          onConfirm();
        } else {
          setArmed(true);
        }
      }}
    >
      {armed ? confirmLabel : children}
    </button>
  );
}

/* ---------- Theory chip ---------- */
export function Theory({ id }) {
  const { state } = useStore();
  const [open, setOpen] = useState(false);
  const t = THEORY[id];
  if (!state.showTheory || !t) return null;
  return (
    <span className="theory" onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <button
        type="button"
        className="theory-chip"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        onBlur={() => setOpen(false)}
      >
        <Icon name="book" size={13} />
        {t.label}
      </button>
      {open && (
        <span role="tooltip" className="theory-pop">
          {t.text}
        </span>
      )}
    </span>
  );
}

/* ---------- Segmented control ---------- */
export function Segmented({ label, options, value, onChange, className = '' }) {
  return (
    <div className={`seg ${className}`} role="group" aria-label={label}>
      {options.map((o) => (
        <button
          type="button"
          key={o.value}
          className="seg-btn"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------- Editable lists ---------- */
export function ListEditor({ items, onChange, placeholder, addLabel, label }) {
  const update = (i, v) => onChange(items.map((it, j) => (j === i ? v : it)));
  const remove = (i) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className="list-editor">
      {items.map((it, i) => (
        <div className="list-row" key={i}>
          <input
            className="input"
            value={it}
            placeholder={placeholder}
            aria-label={`${label} ${i + 1}`}
            onChange={(e) => update(i, e.target.value)}
          />
          <button type="button" className="icon-btn" aria-label={`Remove ${label.toLowerCase()} ${i + 1}`} onClick={() => remove(i)}>
            <Icon name="x" />
          </button>
        </div>
      ))}
      <button type="button" className="btn-ghost add-btn" onClick={() => onChange([...items, ''])}>
        <Icon name="plus" size={14} />
        {addLabel}
      </button>
    </div>
  );
}

export function CollaboratorEditor({ items, onChange }) {
  const update = (i, patch) => onChange(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const remove = (i) => onChange(items.filter((_, j) => j !== i));
  return (
    <div className="list-editor">
      {items.map((it, i) => (
        <div className="list-row list-row-split" key={i}>
          <input
            className="input"
            value={it.name}
            placeholder="Name"
            aria-label={`Colleague ${i + 1} name`}
            onChange={(e) => update(i, { name: e.target.value })}
          />
          <input
            className="input"
            value={it.reason}
            placeholder="What you work on together"
            aria-label={`Colleague ${i + 1} reason`}
            onChange={(e) => update(i, { reason: e.target.value })}
          />
          <button type="button" className="icon-btn" aria-label={`Remove colleague ${i + 1}`} onClick={() => remove(i)}>
            <Icon name="x" />
          </button>
        </div>
      ))}
      <button type="button" className="btn-ghost add-btn" onClick={() => onChange([...items, { name: '', reason: '' }])}>
        <Icon name="plus" size={14} />
        Add colleague
      </button>
    </div>
  );
}

/* ---------- Toast ---------- */
export function Toast() {
  const { state, dispatch } = useStore();
  useEffect(() => {
    if (!state.toast) return;
    const t = setTimeout(() => dispatch({ type: 'clearToast' }), 2600);
    return () => clearTimeout(t);
  }, [state.toast, dispatch]);
  return (
    <div className="toast-region" role="status" aria-live="polite">
      {state.toast && (
        <div className="toast" key={state.toast.id}>
          <Icon name="check" size={14} />
          {state.toast.text}
        </div>
      )}
    </div>
  );
}

/* ---------- Progress bar ---------- */
export function Progress({ value, total, stage }) {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className={`progress stage-${stage}`} role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
      <span style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Avatar({ name, relation, size = 'md' }) {
  const ini = (name || '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
  return (
    <span className={`avatar avatar-${size} rel-${relation || 'none'}`} aria-hidden="true">
      {ini}
    </span>
  );
}
