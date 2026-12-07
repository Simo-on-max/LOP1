import { useState } from 'react';
import { useStore } from '../store';
import { PLAYBOOKS } from '../playbook';
import { STAGES } from '../data';
import { Avatar, Icon, Segmented, Theory } from '../components/ui';

const stageName = (id) => STAGES.find((s) => s.id === id)?.name;

export default function Playbook() {
  const { state, dispatch } = useStore();
  const isManager = state.view === 'manager';
  const [roleId, setRoleId] = useState('marketing');
  const book = PLAYBOOKS[roleId];
  const [skillId, setSkillId] = useState(book.skills[0].id);
  const skill = book.skills.find((s) => s.id === skillId) || book.skills[0];

  const switchRole = (id) => {
    setRoleId(id);
    setSkillId(PLAYBOOKS[id].skills[0].id);
  };

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>How to do the job</h1>
        <p className="lede">{book.intro}</p>
        <div className="playbook-head-row">
          <Segmented
            label="Role"
            value={roleId}
            onChange={switchRole}
            options={Object.values(PLAYBOOKS).map((b) => ({ value: b.id, label: b.label }))}
          />
          <Theory id="fayolGangplank" />
        </div>

      </header>

      <div className="playbook">
        <nav className="skill-list" aria-label={`${book.role} skills`}>
          <p className="skill-list-title">{book.role}</p>
          <ul>
            {book.skills.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  className={`skill-item stage-${s.stage}`}
                  aria-current={s.id === skill.id ? 'true' : undefined}
                  onClick={() => setSkillId(s.id)}
                >
                  <span className="skill-item-title">{s.title}</span>
                  <span className="skill-item-stage">Practise in {stageName(s.stage)}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <article className={`panel skill stage-${skill.stage}`} key={skill.id}>
          <div className="skill-head">
            <span className={`mode-chip stage-${skill.stage}`}>Practise in {stageName(skill.stage)}</span>
            <h2>{skill.title}</h2>
            <p className="skill-summary">{skill.summary}</p>
            <p className="skill-why">{skill.why}</p>
          </div>

          <section className="skill-section">
            <h3>How we do it here</h3>
            <ol className="skill-steps">
              {skill.steps.map((st) => (
                <li key={st}>{st}</li>
              ))}
            </ol>
          </section>

          <section className="skill-section">
            <h3>Learn it from</h3>
            <ul className="experts">
              {skill.experts.map((ex) => (
                <li key={ex.name} className="expert">
                  <Avatar name={ex.name} />
                  <div className="expert-body">
                    <strong>{ex.name}</strong>
                    <span className="muted">{ex.title}</span>
                    <p>
                      <span className="expert-ask">Ask about:</span> {ex.ask}
                    </p>
                    <div className="expert-actions">
                      {!isManager && (
                        <button
                          type="button"
                          className="btn-secondary btn-small"
                          onClick={() =>
                            dispatch({
                              type: 'draftQuestion',
                              text: `Could I set up time with ${ex.name.split(' ')[0]} to learn “${skill.title.toLowerCase()}”? ${ex.ask}`,
                            })
                          }
                        >
                          Ask a question
                        </button>
                      )}
                      {ex.teamId && (
                        <button type="button" className="link" onClick={() => dispatch({ type: 'focusTeam', id: ex.teamId })}>
                          Show on Team Map
                        </button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          <div className="skill-grid skill-grid-3">
            <section className="skill-section">
              <h3>What good looks like</h3>
              <ul className="check-list">
                {skill.good.map((g) => (
                  <li key={g}>
                    <Icon name="check" size={14} />
                    {g}
                  </li>
                ))}
              </ul>
            </section>
            <section className="skill-section">
              <h3>Common mistakes</h3>
              <ul className="mistake-list">
                {skill.mistakes.map((m) => (
                  <li key={m}>
                    <Icon name="x" size={14} />
                    {m}
                  </li>
                ))}
              </ul>
            </section>
            {skill.resources?.length > 0 && (
              <section className="skill-section">
                <h3>Useful material</h3>
                <ul className="resources">
                  {skill.resources.map((r) => (
                    <li key={r}>
                      <Icon name="book" size={14} />
                      {r}
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}
