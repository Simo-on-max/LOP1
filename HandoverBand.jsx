import { STAGES, stageForDay } from '../data';

const stageForDayId = (d) => stageForDay(d).id;

// The manager-led share of the work over 90 days (smoothstep from 86% to 10%).
export function managerShare(day) {
  const t = Math.min(Math.max(day / 90, 0), 1);
  const s = t * t * (3 - 2 * t);
  return 0.86 - 0.76 * s;
}

const W = 900;
const H = 100;
const x = (d) => (d / 90) * W;
const y = (d) => managerShare(d) * H;

function curvePoints() {
  const pts = [];
  for (let d = 0; d <= 90; d += 1) pts.push(`${x(d).toFixed(1)},${y(d).toFixed(2)}`);
  return pts;
}

export default function HandoverBand({ day, manager, employee, progress }) {
  const pts = curvePoints();
  const managerArea = `M0,0 L${pts.join(' L')} L${W},0 Z`;
  const employeeArea = `M0,${H} L${pts.join(' L')} L${W},${H} Z`;
  const clampedDay = Math.min(Math.max(day, 0), 90);
  const left = (clampedDay / 90) * 100;
  const dotTop = managerShare(clampedDay) * 100;
  const labelAlign = left < 12 ? 'start' : left > 88 ? 'end' : 'center';

  return (
    <figure className="band">
      <div className="band-plot">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <clipPath id="employee-area">
              <path d={employeeArea} />
            </clipPath>
          </defs>
          <path d={managerArea} className="band-manager" />
          <g clipPath="url(#employee-area)">
            <rect x="0" y="0" width={x(30)} height={H} className="band-learn" />
            <rect x={x(30)} y="0" width={x(30)} height={H} className="band-contribute" />
            <rect x={x(60)} y="0" width={x(30)} height={H} className="band-own" />
          </g>
          <polyline points={pts.join(' ')} className="band-curve" vectorEffect="non-scaling-stroke" />
          <line x1={x(30)} x2={x(30)} y1="0" y2={H} className="band-divider" vectorEffect="non-scaling-stroke" />
          <line x1={x(60)} x2={x(60)} y1="0" y2={H} className="band-divider" vectorEffect="non-scaling-stroke" />
        </svg>
        <span className="band-label band-label-manager">{manager} leads</span>
        <span className="band-label band-label-employee">{employee} owns</span>
        <div className="band-marker" style={{ left: `${left}%` }}>
          <span className={`band-day align-${labelAlign}`}>Day {day}</span>
          <span className="band-dot" style={{ top: `${dotTop}%` }} />
        </div>
      </div>
      <figcaption className="band-legend">
        {STAGES.map((s) => (
          <div key={s.id} className={`band-stage stage-${s.id} ${stageForDayId(day) === s.id ? 'is-now' : ''}`}>
            <strong>{s.name}</strong>
            <span>
              {s.range}, {manager} is {s.style.toLowerCase()}
            </span>
            {progress && (
              <span className="band-stage-progress">
                <span className="band-bar">
                  <span style={{ width: `${progress[s.id].total ? (progress[s.id].done / progress[s.id].total) * 100 : 0}%` }} />
                </span>
                {progress[s.id].done}/{progress[s.id].total}
              </span>
            )}
          </div>
        ))}
      </figcaption>
    </figure>
  );
}
