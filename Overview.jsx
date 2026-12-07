import { useStore, usePeople, computeGaps } from '../store';
import { STAGES, STATEMENTS, CHECKPOINTS, stageForDay, cardIsReady } from '../data';
import HandoverBand from '../components/HandoverBand';
import { Icon, Theory } from '../components/ui';

export default function Overview() {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const isManager = state.view === 'manager';
  const go = (page) => dispatch({ type: 'setPage', page });

  if (!state.planGenerated) {
    return <EmptyStart isManager={isManager} ready={cardIsReady(state.roleCard)} go={go} dispatch={dispatch} people={people} />;
  }

  const stage = stageForDay(state.day);
  const card = state.roleCard;
  const progress = Object.fromEntries(
    STAGES.map((s) => {
      const tasks = state.tasks.filter((t) => t.stage === s.id);
      return [s.id, { done: tasks.filter((t) => t.done).length, total: tasks.length }];
    }),
  );

  // One list of what to do next: open issues first, then tasks from the current stage.
  const upNext = [];
  computeGaps(state)
    .filter((g) => !g.resolution)
    .forEach((g) => {
      const st = STATEMENTS.find((s) => s.id === g.statementId);
      upNext.push({
        key: g.key,
        tone: 'flag',
        icon: 'flag',
        title: `Talk about ${st.field.toLowerCase()}`,
        text: `You rated it differently at day ${g.checkpoint}: ${people.managerFirst} ${g.manager}, ${people.employeeFirst} ${g.employee}.`,
        action: 'Open',
        page: 'checkins',
      });
    });
  const openCp = CHECKPOINTS.find((cp) => cp <= state.day && !state.checkins[cp][state.view]);
  if (openCp) {
    upNext.push({
      key: `cp${openCp}`,
      tone: 'accent',
      icon: 'check',
      title: `Answer the day ${openCp} check-in`,
      text: 'Six short statements. It takes two minutes.',
      action: 'Start',
      page: 'checkins',
    });
  }
  const unanswered = state.questions.filter((q) => !q.answer);
  if (isManager && unanswered.length) {
    upNext.push({
      key: 'q',
      tone: 'accent',
      icon: 'sparkle',
      title: `${unanswered.length} ${unanswered.length === 1 ? 'question' : 'questions'} from ${people.employeeFirst}`,
      text: 'Quick answers make it easier to keep asking.',
      action: 'Answer',
      page: 'questions',
    });
  }
  // Open deliverables up to the current stage come first (soonest due), then this stage's tasks.
  const stageOrder = STAGES.findIndex((s) => s.id === stage.id);
  const openDeliverables = state.tasks
    .filter((t) => t.kind === 'deliverable' && !t.done && STAGES.findIndex((s) => s.id === t.stage) <= stageOrder)
    .sort((a, b) => a.dueDay - b.dueDay);
  const openTasks = state.tasks.filter((t) => t.stage === stage.id && !t.done && t.kind !== 'deliverable');
  [...openDeliverables, ...openTasks].slice(0, Math.max(0, 5 - upNext.length)).forEach((t) => {
    const deliverable = t.kind === 'deliverable';
    const late = deliverable && t.dueDay < state.day;
    upNext.push({
      key: t.id,
      tone: late ? 'flag' : t.stage,
      icon: null,
      mode: deliverable ? 'Deliverable' : t.mode,
      deliverable,
      title: t.title,
      text: deliverable ? (late ? `Was due by day ${t.dueDay}` : `Due by day ${t.dueDay}`) : null,
      action: null,
      page: 'path',
    });
  });

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>{isManager ? `${people.employeeFirst}’s first 90 days` : `Welcome, ${people.employeeFirst}`}</h1>
        <p className="lede">
          {isManager
            ? `${card.title}. ${stage.managerRole('You')}`
            : `${card.title}. ${stage.employeeRole}`}
        </p>
      </header>

      <section className="panel">
        <div className="panel-head">
          <h2>Who leads the work</h2>
          <Theory id="situational" />
        </div>
        <HandoverBand day={state.day} manager={people.managerFirst} employee={people.employeeFirst} progress={progress} />
      </section>

      <section className="panel">
        <div className="panel-head">
          <h2>Up next</h2>
          <button type="button" className="link" onClick={() => go('path')}>
            See the whole plan
          </button>
        </div>
        {upNext.length === 0 ? (
          <p className="muted">Nothing open. Every task, check-in and question is done.</p>
        ) : (
          <ul className="next-list">
            {upNext.map((it) => (
              <li key={it.key} className={`next-item tone-${it.tone} ${it.mode ? `stage-${it.tone}` : ''}`}>
                {it.icon ? (
                  <span className="next-icon">
                    <Icon name={it.icon} size={14} />
                  </span>
                ) : (
                  <span className={it.deliverable ? 'deliverable-chip' : 'mode-chip'}>{it.mode}</span>
                )}
                <div className="next-body">
                  <strong>{it.title}</strong>
                  {it.text && <span>{it.text}</span>}
                </div>
                <button type="button" className="btn-secondary btn-small" onClick={() => go(it.page)}>
                  {it.action || 'View'}
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function EmptyStart({ isManager, ready, go, dispatch, people }) {
  if (!isManager) {
    return (
      <div className="page">
        <section className="empty">
          <h1 tabIndex={-1}>Your plan is on its way</h1>
          <p className="lede">Your manager writes your Role Card first. Your 90-day plan shows up here as soon as it’s ready.</p>
        </section>
      </div>
    );
  }
  return (
    <div className="page">
      <section className="empty">
        <h1 tabIndex={-1}>From first day to owning the work, in 90 days</h1>
        <p className="lede">Describe the role once. LOP turns it into a plan, and checks in with you both along the way.</p>
        <ol className="steps">
          <li className={ready ? 'is-done' : 'is-current'}>
            <strong>Describe the role</strong>
            <span>What they own, who they work with, what they can decide.</span>
          </li>
          <li className={ready ? 'is-current' : ''}>
            <strong>Get a 90-day plan</strong>
            <span>Learn, then contribute, then own.</span>
          </li>
          <li>
            <strong>Check in at day 30, 60 and 90</strong>
            <span>See where you and {people.employeeFirst === 'the new hire' ? 'your new hire' : people.employeeFirst} disagree.</span>
          </li>
        </ol>
        <div className="actions">
          {ready ? (
            <button type="button" className="btn-primary" onClick={() => dispatch({ type: 'generatePlan' })}>
              Generate the plan
            </button>
          ) : (
            <button type="button" className="btn-primary" onClick={() => dispatch({ type: 'fillSample' })}>
              Use example role
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={() => go('role')}>
            {ready ? 'Review the Role Card' : 'Write my own'}
          </button>
        </div>
      </section>
    </div>
  );
}
