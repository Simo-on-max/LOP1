import { useState } from 'react';
import { useStore, usePeople } from '../store';
import { STAGES, stageForDay } from '../data';
import { ConfirmButton, Icon, Segmented, Theory } from '../components/ui';

export default function Path() {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const isManager = state.view === 'manager';
  const current = stageForDay(state.day);
  const [openId, setOpenId] = useState(current.id);

  if (!state.planGenerated) {
    return (
      <div className="page">
        <section className="empty">
          <h1 tabIndex={-1}>No plan yet</h1>
          <p className="lede">
            {isManager ? 'Write the Role Card first. The plan is generated from it.' : 'Your manager hasn’t made your plan yet.'}
          </p>
          {isManager && (
            <div className="actions">
              <button type="button" className="btn-primary" onClick={() => dispatch({ type: 'setPage', page: 'role' })}>
                Open the Role Card
              </button>
            </div>
          )}
        </section>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>{isManager ? `${people.employeeFirst}’s 90-day plan` : 'Your 90-day plan'}</h1>
        <p className="lede">
          {isManager
            ? 'Generated from the Role Card. Add your own tasks and deliverables to any stage.'
            : 'Same work in every stage. What changes is who leads it.'}
        </p>
        <Theory id="situational" />
      </header>

      {state.planStale && isManager && (
        <p className="hint hint-warn">
          The Role Card changed after this plan was made. Regenerate it from the Role Card; tasks you added yourself are kept.
        </p>
      )}

      <ol className="stages">
        {STAGES.map((s) => (
          <Stage
            key={s.id}
            stage={s}
            open={openId === s.id}
            onToggle={() => setOpenId(openId === s.id ? null : s.id)}
            isNow={s.id === current.id}
            locked={state.day < s.start}
            isManager={isManager}
            people={people}
          />
        ))}
      </ol>
    </div>
  );
}

function Stage({ stage: s, open, onToggle, isNow, locked, isManager, people }) {
  const { state, dispatch } = useStore();
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const tasks = state.tasks.filter((t) => t.stage === s.id);
  const done = tasks.filter((t) => t.done).length;
  const deliverables = tasks.filter((t) => t.kind === 'deliverable').length;
  const pct = tasks.length ? (done / tasks.length) * 100 : 0;

  return (
    <li className={`stage stage-${s.id} ${isNow ? 'is-now' : ''} ${locked ? 'is-locked' : ''} ${open ? 'is-open' : ''}`}>
      <button type="button" className="stage-header" aria-expanded={open} onClick={onToggle}>
        <span className="stage-ring" style={{ '--pct': `${pct}%` }} aria-hidden="true">
          {locked ? <Icon name="lock" size={13} /> : done === tasks.length && tasks.length ? <Icon name="check" size={14} /> : null}
        </span>
        <span className="stage-header-text">
          <span className="stage-header-title">
            <strong>{s.name}</strong>
            {isNow && <span className="status status-now">Now</span>}
          </span>
          <span className="stage-header-sub">
            {s.range}. {people.managerFirst} is {s.style.toLowerCase()}.
            {deliverables > 0 && ` ${deliverables} ${deliverables === 1 ? 'deliverable' : 'deliverables'}.`}
          </span>
        </span>
        <span className="stage-header-count">{locked ? `Opens day ${s.start}` : `${done} of ${tasks.length} done`}</span>
        <Icon name="chevron" size={16} className={`stage-chevron ${open ? '' : 'rot'}`} />
      </button>

      {open && (
        <div className="stage-body">
          <p className="stage-style">{s.managerRole(people.managerFirst)}</p>
          <ul className="tasks">
            {tasks.map((t) =>
              editingId === t.id ? (
                <li key={t.id} className="task-editing">
                  <TaskForm
                    stage={s}
                    initial={t}
                    onCancel={() => setEditingId(null)}
                    onSave={(patch) => {
                      dispatch({ type: 'updateTask', id: t.id, patch });
                      setEditingId(null);
                    }}
                  />
                </li>
              ) : (
                <TaskRow
                  key={t.id}
                  task={t}
                  locked={locked}
                  isManager={isManager}
                  onEdit={() => {
                    setAdding(false);
                    setEditingId(t.id);
                  }}
                />
              ),
            )}
          </ul>

          {isManager &&
            (adding ? (
              <TaskForm
                stage={s}
                onCancel={() => setAdding(false)}
                onSave={(task) => {
                  dispatch({ type: 'addTask', task: { ...task, stage: s.id } });
                  setAdding(false);
                }}
              />
            ) : (
              <button
                type="button"
                className="add-task"
                onClick={() => {
                  setEditingId(null);
                  setAdding(true);
                }}
              >
                <Icon name="plus" size={14} />
                Add a task or deliverable to {s.name}
              </button>
            ))}

          {!locked && done < tasks.length && (
            <button type="button" className="link stage-complete" onClick={() => dispatch({ type: 'completeStage', stage: s.id })}>
              Tick all as done (demo)
            </button>
          )}
        </div>
      )}
    </li>
  );
}

function TaskRow({ task: t, locked, isManager, onEdit }) {
  const { dispatch } = useStore();
  const isDeliverable = t.kind === 'deliverable';
  return (
    <li className={`task ${t.done ? 'is-done' : ''} ${isDeliverable ? 'is-deliverable' : ''}`}>
      <label>
        <input type="checkbox" checked={t.done} disabled={locked} onChange={() => dispatch({ type: 'toggleTask', id: t.id })} />
        <span className="checkbox" aria-hidden="true">
          <Icon name="check" size={12} />
        </span>
        <span className="task-text">
          <span className="task-title">{t.title}</span>
          {t.detail && <span className="task-detail">{t.detail}</span>}
          {isDeliverable && (
            <span className="task-due">
              {t.done ? 'Delivered' : `Due by day ${t.dueDay}`}
            </span>
          )}
        </span>
      </label>
      <span className="task-side">
        {isDeliverable ? (
          <span className="deliverable-chip">Deliverable</span>
        ) : (
          <span className={`mode-chip stage-${t.stage}`}>{t.mode}</span>
        )}
        {isManager && (
          <span className="task-tools">
            <button type="button" className="icon-btn icon-btn-sm icon-btn-edit" aria-label={`Edit ${t.title}`} onClick={onEdit}>
              <Icon name="edit" size={14} />
            </button>
            <ConfirmButton
              className="icon-btn icon-btn-sm"
              aria-label={`Remove ${t.title}`}
              confirmLabel="Remove?"
              onConfirm={() => dispatch({ type: 'deleteTask', id: t.id })}
            >
              <Icon name="trash" size={14} />
            </ConfirmButton>
          </span>
        )}
      </span>
    </li>
  );
}

function TaskForm({ stage, initial, onSave, onCancel }) {
  const [kind, setKind] = useState(initial?.kind || 'task');
  const [title, setTitle] = useState(initial?.title || '');
  const [detail, setDetail] = useState(initial?.detail || '');
  const [dueDay, setDueDay] = useState(initial?.dueDay || stage.end);
  const min = stage.start === 1 ? 1 : stage.start + 1;
  const valid = title.trim() && (kind === 'task' || (dueDay >= min && dueDay <= stage.end));
  const noun = kind === 'deliverable' ? 'deliverable' : 'task';

  return (
    <form
      className="task-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (!valid) return;
        onSave({
          kind,
          title: title.trim(),
          detail: detail.trim(),
          dueDay: kind === 'deliverable' ? Number(dueDay) : undefined,
          mode: initial?.mode || stage.mode,
        });
      }}
    >
      <div className="task-form-row">
        <Segmented
          label="Type"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'task', label: 'Task' },
            { value: 'deliverable', label: 'Deliverable' },
          ]}
        />
        <span className="muted small">
          {kind === 'deliverable' ? 'Something finished to hand over, with a due day.' : 'Something to do or learn in this stage.'}
        </span>
      </div>
      <label className="lbl">
        {kind === 'deliverable' ? 'What should be delivered?' : 'What should they do?'}
        <input
          className="input"
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder={kind === 'deliverable' ? 'Q1 social media plan' : 'Sit in on the monthly sales meeting'}
        />
      </label>
      <div className={kind === 'deliverable' ? 'task-form-grid' : ''}>
        <label className="lbl">
          <span>
            Details <span className="optional">(optional)</span>
          </span>
          <input
            className="input"
            value={detail}
            onChange={(e) => setDetail(e.target.value)}
            placeholder={kind === 'deliverable' ? 'Two pages, shared with the marketing team' : 'Why it matters, or who to go with'}
          />
        </label>
        {kind === 'deliverable' && (
          <label className="lbl">
            Due by day
            <input
              className="input"
              type="number"
              min={min}
              max={stage.end}
              value={dueDay}
              onChange={(e) => setDueDay(e.target.value === '' ? '' : Number(e.target.value))}
            />
          </label>
        )}
      </div>
      {kind === 'deliverable' && !(dueDay >= min && dueDay <= stage.end) && (
        <p className="form-error">
          Pick a day between {min} and {stage.end}, inside the {stage.name} stage.
        </p>
      )}
      <div className="task-form-actions">
        <button type="button" className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={!valid}>
          {initial ? 'Save changes' : `Add ${noun}`}
        </button>
      </div>
    </form>
  );
}
