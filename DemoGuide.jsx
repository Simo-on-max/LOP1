import { useState } from 'react';
import { useStore, usePeople, computeGaps } from '../store';
import { DAYS, cardIsReady } from '../data';
import { ConfirmButton, Icon, Segmented } from './ui';

// A floating guide that walks a presenter through the demo, and holds the demo-only controls
// (simulated day, theory chips, reset) so the product screens stay clean.
export default function DemoGuide() {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const [open, setOpen] = useState(false);
  const m = people.managerFirst === 'the manager' ? 'Tomas' : people.managerFirst;
  const e = people.employeeFirst === 'the new hire' ? 'Maya' : people.employeeFirst;

  const go = (view, page) => {
    dispatch({ type: 'setView', view });
    dispatch({ type: 'setPage', page });
  };
  const gaps30 = computeGaps(state).filter((g) => g.checkpoint === 30);

  const steps = [
    {
      title: 'Fill in the Role Card',
      text: `As ${m}, describe the new role.`,
      done: cardIsReady(state.roleCard),
      action: 'Use example role',
      run: () => {
        dispatch({ type: 'setView', view: 'manager' });
        dispatch({ type: 'fillSample' });
      },
    },
    {
      title: 'Generate the 90-day plan',
      text: 'The Role Card turns into Learn, Contribute and Own tasks.',
      done: state.planGenerated,
      action: 'Generate plan',
      run: () => {
        dispatch({ type: 'setView', view: 'manager' });
        dispatch({ type: 'generatePlan' });
      },
    },
    {
      title: 'Jump to day 30',
      text: 'Time moves forward and the first check-in opens.',
      done: state.day >= 30,
      action: 'Go to day 30',
      run: () => {
        dispatch({ type: 'setDay', day: 30 });
        dispatch({ type: 'setPage', page: 'overview' });
      },
    },
    {
      title: `${m} answers the check-in`,
      text: 'Six statements, each rated from 1 to 5.',
      done: !!state.checkins[30].manager,
      action: `Open as ${m}`,
      run: () => go('manager', 'checkins'),
    },
    {
      title: `${e} answers the same check-in`,
      text: 'Answers stay hidden until both are in.',
      done: !!state.checkins[30].employee,
      action: `Switch to ${e}`,
      run: () => go('employee', 'checkins'),
    },
    {
      title: 'Talk about the gap',
      text: `They see decision rights differently. ${m} writes down what they agreed.`,
      done: gaps30.length > 0 && gaps30.every((g) => g.resolution),
      action: `Open as ${m}`,
      run: () => go('manager', 'checkins'),
    },
    {
      title: `See how ${e} learns the job`,
      text: 'Step-by-step guides, and who to ask for each skill.',
      done: (state.visited || []).includes('playbook'),
      action: 'Open the guides',
      run: () => go('employee', 'playbook'),
    },
  ];

  const currentIndex = steps.findIndex((s) => !s.done);
  const allDone = currentIndex === -1;
  const current = allDone ? null : steps[currentIndex];
  const doneCount = steps.filter((s) => s.done).length;

  return (
    <aside className={`demo ${open ? 'is-open' : ''}`} aria-label="Demo guide">
      <div className="demo-head">
        <div className="demo-progress" aria-hidden="true">
          {steps.map((s, i) => (
            <span key={i} className={s.done ? 'is-done' : i === currentIndex ? 'is-current' : ''} />
          ))}
        </div>
        <button type="button" className="demo-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span>Demo guide</span>
          <span className="demo-count">
            {doneCount} of {steps.length}
          </span>
          <Icon name="chevron" size={14} className={open ? 'rot' : ''} />
        </button>
      </div>

      {current ? (
        <div className="demo-current">
          <p className="demo-step-title">{current.title}</p>
          <p className="demo-step-text">{current.text}</p>
          <button type="button" className="btn-primary btn-small" onClick={current.run}>
            {current.action}
          </button>
        </div>
      ) : (
        <div className="demo-current">
          <p className="demo-step-title">That’s the whole story</p>
          <p className="demo-step-text">Try day 60 and 90, or reset to present it again.</p>
        </div>
      )}

      {open && (
        <div className="demo-more">
          <ol className="demo-steps">
            {steps.map((s, i) => (
              <li key={i} className={s.done ? 'is-done' : i === currentIndex ? 'is-current' : ''}>
                <span className="demo-dot" aria-hidden="true">
                  {s.done ? <Icon name="check" size={11} /> : i + 1}
                </span>
                <button type="button" className="demo-step-link" onClick={s.run}>
                  {s.title}
                </button>
              </li>
            ))}
          </ol>

          <div className="demo-controls">
            <div className="demo-row">
              <span className="demo-label">Simulated day</span>
              <Segmented
                label="Simulated day"
                value={state.day}
                onChange={(d) => dispatch({ type: 'setDay', day: d })}
                options={DAYS.map((d) => ({ value: d, label: String(d) }))}
              />
            </div>
            <label className="switch demo-row">
              <span className="demo-label">Show the theory behind each feature</span>
              <input type="checkbox" checked={state.showTheory} onChange={() => dispatch({ type: 'toggleTheory' })} />
              <span className="switch-track" aria-hidden="true" />
            </label>
            <ConfirmButton
              className="btn-ghost demo-reset"
              confirmLabel="Click again to clear everything"
              onConfirm={() => dispatch({ type: 'reset' })}
            >
              <Icon name="reset" size={14} />
              Start over
            </ConfirmButton>
          </div>
        </div>
      )}
    </aside>
  );
}
