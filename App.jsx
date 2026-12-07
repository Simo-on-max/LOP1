import { useEffect, useRef, useState } from 'react';
import { useStore, computeGaps, usePeople } from './store';
import { Avatar, Icon, Toast } from './components/ui';
import DemoGuide from './components/DemoGuide';
import Overview from './views/Overview';
import RoleCard from './views/RoleCard';
import Path from './views/Path';
import CheckIns from './views/CheckIns';
import TeamMap from './views/TeamMap';
import Questions from './views/Questions';
import FullVersion from './views/FullVersion';
import Playbook from './views/Playbook';

const PAGES = {
  overview: Overview,
  role: RoleCard,
  path: Path,
  playbook: Playbook,
  checkins: CheckIns,
  team: TeamMap,
  questions: Questions,
  okr: FullVersion,
  growth: FullVersion,
};

export default function App() {
  const { state } = useStore();
  const Page = PAGES[state.page] || Overview;
  const mainRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);

  // Move focus to the new page heading for keyboard and screen-reader users.
  useEffect(() => {
    mainRef.current?.querySelector('h1')?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
    setMenuOpen(false);
  }, [state.page]);

  return (
    <div className={`app view-${state.view}`}>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <div className="shell">
        <Sidebar menuOpen={menuOpen} onToggleMenu={() => setMenuOpen((o) => !o)} />
        <main id="main" className="main" ref={mainRef}>
          <Page key={state.page} />
        </main>
      </div>
      <DemoGuide />
      <Toast />
    </div>
  );
}

function Brand() {
  return (
    <div className="brand">
      <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="8" fill="#172033" />
        <path d="M6 22 C12 22 14 10 26 10" stroke="#F2F3EF" strokeWidth="3" fill="none" strokeLinecap="round" />
        <circle cx="26" cy="10" r="3" fill="#4FA77B" />
      </svg>
      <span className="brand-name">LOP</span>
    </div>
  );
}

function Sidebar({ menuOpen, onToggleMenu }) {
  const { state, dispatch } = useStore();
  const people = usePeople();
  const isManager = state.view === 'manager';
  const openGaps = computeGaps(state).filter((g) => !g.resolution).length;
  const unanswered = state.questions.filter((q) => !q.answer).length;

  const groups = [
    {
      title: 'Plan',
      items: [
        { id: 'overview', label: 'Overview' },
        { id: 'role', label: 'Role Card' },
        { id: 'path', label: '90-day path' },
      ],
    },
    {
      title: 'Learn',
      items: [
        { id: 'playbook', label: 'How to do the job' },
        { id: 'team', label: 'Team Map' },
      ],
    },
    {
      title: 'Talk',
      items: [
        { id: 'checkins', label: 'Check-ins', badge: openGaps || null, flag: openGaps > 0 },
        { id: 'questions', label: isManager ? 'Questions' : 'Ask a question', badge: isManager ? unanswered || null : null },
      ],
    },
  ];

  const go = (page) => dispatch({ type: 'setPage', page });
  const setView = (view) => dispatch({ type: 'setView', view });

  return (
    <aside className={`sidebar ${menuOpen ? 'is-open' : ''}`}>
      <div className="sidebar-top">
        <Brand />
        <button type="button" className="menu-btn" aria-expanded={menuOpen} aria-controls="main-nav" onClick={onToggleMenu}>
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      <div className="sidebar-body" id="main-nav">
        <div className="persona" role="group" aria-label="View the app as">
          <span className="persona-label">Viewing as</span>
          {[
            { view: 'manager', name: people.manager, role: 'Manager', rel: 'none' },
            { view: 'employee', name: people.employee, role: 'New hire', rel: 'employee' },
          ].map((p) => (
            <button
              key={p.view}
              type="button"
              className="persona-btn"
              aria-pressed={state.view === p.view}
              onClick={() => setView(p.view)}
            >
              <Avatar name={p.name} size="sm" relation={p.rel} />
              <span className="persona-text">
                <span className="persona-name">{p.name}</span>
                {p.name !== p.role && p.name !== 'New hire' && <span className="persona-role">{p.role}</span>}
              </span>
            </button>
          ))}
        </div>

        <nav aria-label="Main">
          {groups.map((g) => (
            <div className="nav-group" key={g.title}>
              <span className="nav-group-title">{g.title}</span>
              <ul className="nav-list">
                {g.items.map((it) => (
                  <li key={it.id}>
                    <button
                      type="button"
                      className="nav-item"
                      aria-current={state.page === it.id ? 'page' : undefined}
                      onClick={() => go(it.id)}
                    >
                      <span>{it.label}</span>
                      {it.badge && <span className={`nav-badge ${it.flag ? 'is-flag' : ''}`}>{it.badge}</span>}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="nav-group nav-group-later">
            <span className="nav-group-title">Coming later</span>
            <ul className="nav-list">
              {[
                { id: 'okr', label: 'OKR Tracker' },
                { id: 'growth', label: 'Growth Tracker' },
              ].map((it) => (
                <li key={it.id}>
                  <button
                    type="button"
                    className="nav-item is-locked"
                    aria-current={state.page === it.id ? 'page' : undefined}
                    onClick={() => go(it.id)}
                  >
                    <span>{it.label}</span>
                    <Icon name="lock" size={13} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      </div>
    </aside>
  );
}
