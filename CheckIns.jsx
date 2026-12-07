import { useState } from 'react';
import { useStore, usePeople, computeGaps, gapKey } from '../store';
import { CHECKPOINTS, GAP_THRESHOLD, SAMPLE_ANSWERS, SCALE, STATEMENTS, initials } from '../data';
import { Icon, Theory } from '../components/ui';

export default function CheckIns() {
  const { state } = useStore();
  const defaultCp = [...CHECKPOINTS].reverse().find((cp) => cp <= state.day) || 30;
  const [cp, setCp] = useState(defaultCp);
  const gaps = computeGaps(state);

  if (!state.planGenerated) {
    return (
      <div className="page">
        <section className="empty">
          <h1 tabIndex={-1}>Check-ins start after the plan</h1>
          <p className="lede">Generate the 90-day plan first. Check-ins open at day 30, 60 and 90.</p>
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Check-ins</h1>
        <p className="lede">
          At day 30, 60 and 90 you both rate the same six statements. A difference of {GAP_THRESHOLD} or more is flagged
          for your next 1:1.
        </p>
        <Theory id="gapAnalysis" />
      </header>

      <div className="tabs" role="tablist" aria-label="Check-in">
        {CHECKPOINTS.map((c) => {
          const locked = c > state.day;
          const ci = state.checkins[c];
          const flagged = gaps.some((g) => g.checkpoint === c && !g.resolution);
          const status = locked
            ? `Opens day ${c}`
            : ci.manager && ci.employee
              ? flagged
                ? 'Gap to discuss'
                : 'Complete'
              : ci.manager || ci.employee
                ? '1 of 2 answered'
                : 'Open';
          return (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={cp === c}
              className={`tab ${locked ? 'is-locked' : ''} ${flagged ? 'is-flag' : ''}`}
              onClick={() => setCp(c)}
            >
              <span className="tab-title">Day {c}</span>
              <span className="tab-status">
                {locked && <Icon name="lock" size={12} />}
                {flagged && <Icon name="flag" size={12} />}
                {status}
              </span>
            </button>
          );
        })}
      </div>

      <div role="tabpanel">
        <Checkpoint key={`${cp}-${state.view}`} cp={cp} />
      </div>
    </div>
  );
}

function Checkpoint({ cp }) {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const me = state.view;
  const other = me === 'manager' ? 'employee' : 'manager';
  const otherName = me === 'manager' ? people.employeeFirst : people.managerFirst;
  const ci = state.checkins[cp];

  if (cp > state.day) {
    return (
      <section className="panel locked-panel">
        <Icon name="lock" size={20} />
        <div>
          <h2>The day {cp} check-in opens on day {cp}</h2>
          <p className="muted">Move the simulated day forward at the top of the page to open it.</p>
        </div>
      </section>
    );
  }

  const both = ci.manager && ci.employee;

  return (
    <>
      <div className="checkin-status">
        <StatusPill done={!!ci[me]} label={me === 'manager' ? `You (${people.managerFirst})` : `You (${people.employeeFirst})`} />
        <StatusPill done={!!ci[other]} label={otherName} />
      </div>

      {!ci[me] && <CheckinForm cp={cp} me={me} people={people} onSubmit={(answers) => dispatch({ type: 'submitCheckin', checkpoint: cp, who: me, answers })} />}

      {ci[me] && !both && (
        <section className="panel waiting">
          <h2>Thanks, your answers are in</h2>
          <p>
            You’ll see the comparison once {otherName} has answered too. Answers stay hidden until then, so neither of
            you is influenced by the other.
          </p>
          <p className="muted">For the demo: switch to the {other} view at the top to answer as {otherName}.</p>
        </section>
      )}

      {both && <Results cp={cp} people={people} />}
    </>
  );
}

function StatusPill({ done, label }) {
  return (
    <span className={`status-pill ${done ? 'is-done' : ''}`}>
      {done ? <Icon name="check" size={12} /> : <span className="dot-empty" aria-hidden="true" />}
      {label}: {done ? 'answered' : 'not answered yet'}
    </span>
  );
}

function CheckinForm({ cp, me, people, onSubmit }) {
  const [answers, setAnswers] = useState({});
  const complete = STATEMENTS.every((s) => answers[s.id]);
  const text = (s) => (me === 'employee' ? s.employee : s.manager(people.employeeFirst));

  return (
    <form
      className="panel checkin-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (complete) onSubmit(answers);
      }}
    >
      <div className="panel-head">
        <h2>Your day {cp} check-in</h2>
        <button type="button" className="link" onClick={() => setAnswers({ ...SAMPLE_ANSWERS[cp][me] })}>
          Use sample answers (demo)
        </button>
      </div>
      <p className="muted">How much do you agree? 1 means not at all, 5 means completely.</p>

      <ol className="statements">
        {STATEMENTS.map((s) => (
          <li key={s.id} className="statement">
            <fieldset>
              <legend>
                <span className="statement-text">{text(s)}</span>
              </legend>
              <div className="scale">
                {SCALE.map((o) => (
                  <label key={o.value} className="scale-opt" title={o.label}>
                    <input
                      type="radio"
                      name={`${cp}-${s.id}`}
                      value={o.value}
                      checked={answers[s.id] === o.value}
                      onChange={() => setAnswers((a) => ({ ...a, [s.id]: o.value }))}
                    />
                    <span className="scale-num">{o.value}</span>
                    <span className="sr-only">{o.label}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <div className="form-foot">
        <span className="muted">
          {Object.keys(answers).length} of {STATEMENTS.length} answered
        </span>
        <button type="submit" className="btn-primary" disabled={!complete}>
          Submit check-in
        </button>
      </div>
    </form>
  );
}

function Results({ cp, people }) {
  const { state } = useStore();
  const { manager, employee } = state.checkins[cp];
  const gaps = computeGaps(state).filter((g) => g.checkpoint === cp);

  return (
    <>
      <section className="panel">
        <div className="panel-head">
          <h2>How you each see it</h2>
          <div className="legend">
            <span className="legend-item">
              <span className="pin pin-manager" aria-hidden="true" />
              {people.managerFirst}
            </span>
            <span className="legend-item">
              <span className="pin pin-employee" aria-hidden="true" />
              {people.employeeFirst}
            </span>
          </div>
        </div>
        <div className="compare">
          <div className="compare-scale" aria-hidden="true">
            <span />
            <div className="compare-ticks">
              {SCALE.map((o) => (
                <span key={o.value}>{o.value}</span>
              ))}
            </div>
          </div>
          {STATEMENTS.map((s) => {
            const m = manager.answers[s.id];
            const e = employee.answers[s.id];
            const gap = Math.abs(m - e);
            const flagged = gap >= GAP_THRESHOLD;
            const pos = (v) => `${((v - 1) / 4) * 100}%`;
            const lo = Math.min(m, e);
            const hi = Math.max(m, e);
            return (
              <div key={s.id} className={`compare-row ${flagged ? 'is-flag' : ''}`}>
                <div className="compare-label">
                  <span className="compare-field">{s.field}</span>
                  <span className="compare-text">{s.employee}</span>
                  {flagged && (
                    <span className="flag-note">
                      <Icon name="flag" size={12} />
                      Gap of {gap}
                    </span>
                  )}
                </div>
                <div
                  className="compare-track"
                  role="img"
                  aria-label={`${people.managerFirst} ${m}, ${people.employeeFirst} ${e}${flagged ? `, gap of ${gap}` : ''}`}
                >
                  <span className="track-line" />
                  {[1, 2, 3, 4, 5].map((v) => (
                    <span key={v} className="track-tick" style={{ left: pos(v) }} />
                  ))}
                  {gap > 0 && <span className="track-span" style={{ left: pos(lo), width: `${((hi - lo) / 4) * 100}%` }} />}
                  <span className="pin pin-manager" style={{ left: pos(m) }} title={`${people.managerFirst}: ${m}`}>
                    {gap === 0 ? '' : initials(people.manager)}
                  </span>
                  <span className={`pin pin-employee ${gap === 0 ? 'is-same' : ''}`} style={{ left: pos(e) }} title={`${people.employeeFirst}: ${e}`}>
                    {initials(people.employee)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel agenda">
        <div className="panel-head">
          <h2>1:1 agenda</h2>
          <span className="muted">
            {gaps.length === 0 ? 'No gaps this time' : `${gaps.length} ${gaps.length === 1 ? 'topic' : 'topics'} from this check-in`}
          </span>
        </div>
        {gaps.length === 0 ? (
          <p>You see things the same way on every statement. Keep the 1:1 for what’s next.</p>
        ) : (
          <ul className="agenda-list">
            {gaps.map((g) => (
              <AgendaItem key={g.key} gap={g} people={people} />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}

const SUGGESTED_NOTE = {
  decisions: 'Boosting posts under €500 a month in total is your call. Anything above that, send me a one-line message first.',
  collaborators: 'Lena will introduce you to Sara and Erik this week. After that, go to them directly.',
  success: 'We’ll look at the engagement rate together every Monday when you send the report.',
  responsibilities: 'Let’s walk through the Role Card line by line in the next 1:1.',
  reportsTo: 'I set your priorities. If anyone else asks for work, check with me first.',
  safety: 'Mistakes in the first 90 days are expected. Bring them to the 1:1 and we’ll fix them together.',
};

function AgendaItem({ gap, people }) {
  const { state, dispatch } = useStore();
  const [note, setNote] = useState('');
  const isManager = state.view === 'manager';
  const st = STATEMENTS.find((s) => s.id === gap.statementId);
  const key = gapKey(gap.checkpoint, gap.statementId);
  const res = gap.resolution;
  const higher = gap.manager > gap.employee ? people.managerFirst : people.employeeFirst;
  const lower = gap.manager > gap.employee ? people.employeeFirst : people.managerFirst;

  return (
    <li className={`agenda-item ${res ? 'is-resolved' : ''}`}>
      <div className="agenda-head">
        <span className={`agenda-state ${res ? 'is-resolved' : 'is-open'}`}>
          <Icon name={res ? 'check' : 'flag'} size={12} />
          {res ? 'Resolved' : 'To discuss'}
        </span>
        <Theory id={st.theory} />
      </div>
      <h3>{st.employee}</h3>
      <p className="agenda-why">
        {higher} rated it {Math.max(gap.manager, gap.employee)}, {lower} rated it {Math.min(gap.manager, gap.employee)}.{' '}
        {gap.manager > gap.employee
          ? `${people.managerFirst} thinks this is clear; ${people.employeeFirst} is still unsure.`
          : `${people.employeeFirst} feels more confident about this than ${people.managerFirst} does.`}
      </p>

      <RoleCardExcerpt statementId={gap.statementId} people={people} />

      {res ? (
        <div className="resolution">
          <span className="resolution-by">{people.managerFirst}’s note, day {res.day}</span>
          <p>{res.note}</p>
          {isManager && (
            <button type="button" className="link" onClick={() => dispatch({ type: 'reopenGap', key })}>
              Reopen
            </button>
          )}
        </div>
      ) : isManager ? (
        <form
          className="resolve-form"
          onSubmit={(e) => {
            e.preventDefault();
            if (note.trim()) dispatch({ type: 'resolveGap', key, note: note.trim() });
          }}
        >
          <label className="lbl">
            What you agreed in the 1:1
            <textarea className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Write what you agreed, in plain words." />
          </label>
          <div className="resolve-actions">
            <button type="button" className="link" onClick={() => setNote(SUGGESTED_NOTE[gap.statementId])}>
              Use example note
            </button>
            <button type="submit" className="btn-primary" disabled={!note.trim()}>
              Mark as resolved
            </button>
          </div>
        </form>
      ) : (
        <p className="muted">This is on the agenda for your next 1:1 with {people.managerFirst}. You can also ask about it now from the Ask a question page.</p>
      )}
    </li>
  );
}

function RoleCardExcerpt({ statementId, people }) {
  const { state } = useStore();
  const c = state.roleCard;
  const clean = (l) => l.filter((s) => s.trim());
  let body = null;
  if (statementId === 'decisions') {
    body = (
      <div className="grid-2 decisions">
        <div>
          <h4 className="decide-title decide-alone">Decide alone</h4>
          <ul className="read-list">{clean(c.decideAlone).map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
        <div>
          <h4 className="decide-title decide-approval">Needs approval</h4>
          <ul className="read-list">{clean(c.needsApproval).map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </div>
    );
  } else if (statementId === 'responsibilities') {
    body = <ul className="read-list">{clean(c.responsibilities).map((s) => <li key={s}>{s}</li>)}</ul>;
  } else if (statementId === 'success') {
    body = <ul className="read-list">{clean(c.successMeasures).map((s) => <li key={s}>{s}</li>)}</ul>;
  } else if (statementId === 'collaborators') {
    body = (
      <ul className="read-list">
        {c.collaborators.filter((x) => x.name.trim()).map((x) => (
          <li key={x.name}>
            <strong>{x.name}</strong>: {x.reason}
          </li>
        ))}
      </ul>
    );
  } else if (statementId === 'reportsTo') {
    body = <p>{c.reportsToName}{c.reportsToTitle ? `, ${c.reportsToTitle}` : ''}</p>;
  } else {
    body = <p>{people.employeeFirst} can ask questions at any time, anonymously if they prefer.</p>;
  }
  return (
    <details className="excerpt" open>
      <summary>What the Role Card says</summary>
      <div className="excerpt-body">{body}</div>
    </details>
  );
}
