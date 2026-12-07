import { useStore } from '../store';
import { FULL_VERSION } from '../data';
import { Icon } from '../components/ui';

export default function FullVersion() {
  const { state } = useStore();
  const item = FULL_VERSION[state.page];
  return (
    <div className="page">
      <header className="page-head">
        <h1 tabIndex={-1}>{item.title}</h1>
        <p className="lede">{item.text}</p>
      </header>
      <section className="panel locked-panel">
        <Icon name="lock" size={20} />
        <div>
          <h2>Part of the full version</h2>
          <p className="muted">This demo covers the Role Card, the 90-day path, check-ins and the Team Map. The full version adds:</p>
          <ul className="read-list">
            {item.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
