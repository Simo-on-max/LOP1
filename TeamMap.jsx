import { useMemo, useState } from 'react';
import { useStore, usePeople } from '../store';
import { TEAM, RELATIONS, initials } from '../data';
import { Icon, Theory } from '../components/ui';

const CX = 340;
const CY = 218;
// Inner ring: manager and buddy. Outer ring: collaborators and wider team.
const PLACEMENT = {
  tomas: { ring: 1, angle: 222 },
  lena: { ring: 1, angle: 318 },
  jonas: { ring: 2, angle: 15 },
  sara: { ring: 2, angle: 90 },
  erik: { ring: 2, angle: 165 },
  nina: { ring: 2, angle: 270 },
};
const RINGS = { 1: { rx: 160, ry: 100 }, 2: { rx: 285, ry: 180 } };

function position(id) {
  const p = PLACEMENT[id];
  const r = RINGS[p.ring];
  const a = (p.angle * Math.PI) / 180;
  return { x: CX + r.rx * Math.cos(a), y: CY + r.ry * Math.sin(a) };
}

function matches(person, q) {
  if (!q) return true;
  const s = q.toLowerCase();
  return (
    person.name.toLowerCase().includes(s) ||
    person.title.toLowerCase().includes(s) ||
    person.topics.some((t) => t.toLowerCase().includes(s))
  );
}

export default function TeamMap() {
  const { state } = useStore();
  const people = usePeople();
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(state.teamFocus || 'lena');
  const q = query.trim();
  const hits = useMemo(() => TEAM.filter((p) => matches(p, q)), [q]);
  const person = TEAM.find((p) => p.id === selected);
  const centerName = state.roleCard.employeeName.trim() || 'Maya Novak';
  const isManager = state.view === 'manager';

  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>Team Map</h1>
        <p className="lede">
          {isManager
            ? `The people ${people.employeeFirst === 'the new hire' ? 'your new hire' : people.employeeFirst} will work with, and what to ask each of them.`
            : 'The people you’ll work with, and what to ask each of them.'}
        </p>
        <Theory id="fayolEsprit" />
      </header>

      <div className="search">
        <Icon name="search" />
        <input
          className="input"
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            const first = TEAM.find((p) => matches(p, e.target.value.trim()));
            if (first && e.target.value.trim()) setSelected(first.id);
          }}
          placeholder="Who knows about… try budget, Figma or reporting"
          aria-label="Search by topic, name or job title"
        />
        {q && (
          <span className="search-count" aria-live="polite">
            {hits.length === 0 ? 'Nobody yet. Ask your buddy Lena.' : `${hits.length} ${hits.length === 1 ? 'person' : 'people'}`}
          </span>
        )}
      </div>

      <div className="team-layout">
        <section className="panel map-panel">
          <svg viewBox="0 0 680 472" className="map" role="group" aria-label="Team map">
            <ellipse cx={CX} cy={CY} rx={RINGS[2].rx} ry={RINGS[2].ry} className="ring" />
            <ellipse cx={CX} cy={CY} rx={RINGS[1].rx} ry={RINGS[1].ry} className="ring" />
            {TEAM.map((p) => {
              const { x, y } = position(p.id);
              return <line key={p.id} x1={CX} y1={CY} x2={x} y2={y} className={`link-line rel-${p.relation} ${matches(p, q) ? '' : 'is-dim'}`} />;
            })}
            <g className="node node-center">
              <circle cx={CX} cy={CY} r="34" />
              <text x={CX} y={CY + 5} className="node-initials">
                {initials(centerName)}
              </text>
              <text x={CX} y={CY + 54} className="node-name">
                {centerName}
              </text>
            </g>
            {TEAM.map((p) => {
              const { x, y } = position(p.id);
              const dim = !matches(p, q);
              const hit = q && !dim;
              return (
                <g
                  key={p.id}
                  className={`node rel-${p.relation} ${dim ? 'is-dim' : ''} ${hit ? 'is-hit' : ''} ${selected === p.id ? 'is-selected' : ''}`}
                  tabIndex={0}
                  role="button"
                  aria-pressed={selected === p.id}
                  aria-label={`${p.name}, ${p.title}, ${RELATIONS[p.relation]}`}
                  onClick={() => setSelected(p.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(p.id);
                    }
                  }}
                >
                  <circle cx={x} cy={y} r="30" className="node-halo" />
                  <circle cx={x} cy={y} r="25" className="node-disc" />
                  <text x={x} y={y + 5} className="node-initials">
                    {initials(p.name)}
                  </text>
                  <text x={x} y={y + 46} className="node-name">
                    {p.name}
                  </text>
                  <text x={x} y={y + 62} className="node-role">
                    {RELATIONS[p.relation]}
                  </text>
                </g>
              );
            })}
          </svg>
          <ul className="map-legend">
            {Object.entries(RELATIONS).map(([k, v]) => (
              <li key={k}>
                <span className={`legend-dot rel-${k}`} aria-hidden="true" />
                {v}
              </li>
            ))}
          </ul>
        </section>

        {person && (
          <aside className="panel person" aria-live="polite">
            <span className={`relation-tag rel-${person.relation}`}>{RELATIONS[person.relation]}</span>
            <h2>{person.name}</h2>
            <p className="person-title">{person.title}</p>
            <p>{person.note}</p>
            <h3 className="sub">Ask me about</h3>
            <ul className="topics">
              {person.topics.map((t) => (
                <li key={t}>
                  <button type="button" className={`topic ${q && t.toLowerCase().includes(q.toLowerCase()) ? 'is-hit' : ''}`} onClick={() => setQuery(t)}>
                    {t}
                  </button>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
