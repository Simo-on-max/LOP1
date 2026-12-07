import { useStore, usePeople } from '../store';
import { cardIsReady } from '../data';
import { CollaboratorEditor, ConfirmButton, ListEditor, Theory } from '../components/ui';

export default function RoleCard() {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const card = state.roleCard;
  const isManager = state.view === 'manager';
  const set = (patch) => dispatch({ type: 'updateCard', patch });
  const ready = cardIsReady(card);
  const empty = !card.employeeName && !card.responsibilities.length;

  if (!isManager) return <RoleCardRead card={card} people={people} />;

  return (
    <div className="page">
      <header className="page-head page-head-actions">
        <div>
          <h1 tabIndex={-1}>Role Card</h1>
          <p className="lede">What the new hire is responsible for, and how you’ll both know it’s going well.</p>
        </div>
        <div className="actions">
          <button type="button" className="btn-secondary" onClick={() => dispatch({ type: 'fillSample' })}>
            Use example role
          </button>
          {state.planGenerated ? (
            <ConfirmButton
              className="btn-primary"
              disabled={!ready}
              confirmLabel="Click again: ticked tasks reset"
              onConfirm={() => dispatch({ type: 'generatePlan' })}
            >
              Regenerate plan
            </ConfirmButton>
          ) : (
            <button type="button" className="btn-primary" disabled={!ready} onClick={() => dispatch({ type: 'generatePlan' })}>
              Generate 90-day plan
            </button>
          )}
        </div>
      </header>

      {!ready && (
        <p className="hint">
          {empty
            ? 'Fill in the card or use the sample data. You need a name, a manager and at least one responsibility to generate the plan.'
            : 'Add a name, a manager and at least one responsibility to generate the plan.'}
        </p>
      )}
      {state.planGenerated && state.planStale && (
        <p className="hint hint-warn">The Role Card changed after the plan was made. Regenerate the plan to apply the changes.</p>
      )}

      <form className="card-doc" onSubmit={(e) => e.preventDefault()}>
        <Field title="New hire">
          <div className="grid-3">
            <label className="lbl">
              Name
              <input className="input" value={card.employeeName} onChange={(e) => set({ employeeName: e.target.value })} placeholder="Maya Novak" />
            </label>
            <label className="lbl">
              Job title
              <input className="input" value={card.title} onChange={(e) => set({ title: e.target.value })} placeholder="Junior Marketing Specialist" />
            </label>
            <label className="lbl">
              Team
              <input className="input" value={card.team} onChange={(e) => set({ team: e.target.value })} placeholder="Marketing" />
            </label>
          </div>
          <label className="lbl">
            What the role is for
            <textarea className="input" rows={2} value={card.purpose} onChange={(e) => set({ purpose: e.target.value })} placeholder="One or two sentences on why this role exists." />
          </label>
        </Field>

        <Field title="Responsibilities" theory="fayolDivision" help="Start each one with a verb. Each becomes three tasks in the plan.">
          <ListEditor
            label="Responsibility"
            items={card.responsibilities}
            onChange={(v) => set({ responsibilities: v })}
            placeholder="Plan and publish the content calendar"
            addLabel="Add responsibility"
          />
        </Field>

        <Field title="Reports to" theory="fayolUnity" help="One person who sets priorities.">
          <div className="grid-2">
            <label className="lbl">
              Name
              <input className="input" value={card.reportsToName} onChange={(e) => set({ reportsToName: e.target.value })} placeholder="Tomas Berg" />
            </label>
            <label className="lbl">
              Job title
              <input className="input" value={card.reportsToTitle} onChange={(e) => set({ reportsToTitle: e.target.value })} placeholder="Marketing Lead" />
            </label>
          </div>
        </Field>

        <Field title="Works with" theory="fayolGangplank" help="Colleagues they should meet in the first 30 days.">
          <CollaboratorEditor items={card.collaborators} onChange={(v) => set({ collaborators: v })} />
        </Field>

        <Field title="Decision rights" theory="fayolAuthority" help="Be specific: amounts, channels, who approves.">
          <div className="grid-2 decisions">
            <div>
              <h4 className="decide-title decide-alone">Can decide alone</h4>
              <ListEditor
                label="Decision"
                items={card.decideAlone}
                onChange={(v) => set({ decideAlone: v })}
                placeholder="Post copy and scheduling"
                addLabel="Add decision"
              />
            </div>
            <div>
              <h4 className="decide-title decide-approval">Needs approval</h4>
              <ListEditor
                label="Approval"
                items={card.needsApproval}
                onChange={(v) => set({ needsApproval: v })}
                placeholder="Spend above €500"
                addLabel="Add decision"
              />
            </div>
          </div>
        </Field>

        <Field title="Success measures" theory="fayolDirection" help="How you’ll both know the role is going well.">
          <ListEditor
            label="Measure"
            items={card.successMeasures}
            onChange={(v) => set({ successMeasures: v })}
            placeholder="Weekly report sent every Monday"
            addLabel="Add measure"
          />
        </Field>
      </form>
    </div>
  );
}

function Field({ title, theory, help, children }) {
  return (
    <fieldset className="field">
      <div className="field-side">
        <legend className="field-title">{title}</legend>
        {help && <p className="field-help">{help}</p>}
        {theory && <Theory id={theory} />}
      </div>
      <div className="field-body">{children}</div>
    </fieldset>
  );
}

function RoleCardRead({ card, people }) {
  if (!card.employeeName) {
    return (
      <div className="page">
        <section className="empty">
          <h1 tabIndex={-1}>Your Role Card isn’t ready yet</h1>
          <p className="lede">Your manager fills it in before your first day. Switch to the manager view to create it.</p>
        </section>
      </div>
    );
  }
  const list = (items) => items.filter((s) => s.trim());
  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Your Role Card</h1>
        <p className="lede">
          {card.title}
          {card.team ? `, ${card.team}` : ''}. Written by {people.manager}.
        </p>
      </header>

      <article className="card-doc card-read">
        {card.purpose && (
          <ReadRow title="What the role is for">
            <p className="purpose">{card.purpose}</p>
          </ReadRow>
        )}
        <ReadRow title="You’re responsible for" theory="fayolDivision">
          <ul className="read-list">
            {list(card.responsibilities).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </ReadRow>
        <ReadRow title="You report to" theory="fayolUnity">
          <p>
            <strong>{card.reportsToName}</strong>
            {card.reportsToTitle ? `, ${card.reportsToTitle}` : ''}
          </p>
        </ReadRow>
        <ReadRow title="You work with" theory="fayolGangplank">
          <ul className="read-list people">
            {card.collaborators
              .filter((c) => c.name.trim())
              .map((c) => (
                <li key={c.name}>
                  <strong>{c.name}</strong>
                  <span>{c.reason}</span>
                </li>
              ))}
          </ul>
        </ReadRow>
        <ReadRow title="Your decisions" theory="fayolAuthority">
          <div className="grid-2 decisions">
            <div>
              <h4 className="decide-title decide-alone">You decide alone</h4>
              <ul className="read-list">
                {list(card.decideAlone).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="decide-title decide-approval">Ask {people.managerFirst} first</h4>
              <ul className="read-list">
                {list(card.needsApproval).map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </div>
          </div>
        </ReadRow>
        <ReadRow title="Success looks like" theory="fayolDirection">
          <ul className="read-list">
            {list(card.successMeasures).map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        </ReadRow>
      </article>
    </div>
  );
}

function ReadRow({ title, theory, children }) {
  return (
    <section className="field">
      <div className="field-side">
        <h2 className="field-title">{title}</h2>
        {theory && <Theory id={theory} />}
      </div>
      <div className="field-body">{children}</div>
    </section>
  );
}
