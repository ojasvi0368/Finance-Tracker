import { COLORS, money } from "../utils";

export function Donut({ data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 70, c = 2 * Math.PI * r;
  let offset = 0;
  if (!total) return <p className="muted">No expenses this month.</p>;
  return (
    <div className="donut">
      <svg viewBox="0 0 200 200" role="img" aria-label="Spending by category">
        <g transform="rotate(-90 100 100)">
          {data.map((d) => {
            const len = (d.value / total) * c;
            const el = (
              <circle key={d.name} cx="100" cy="100" r={r} fill="none" stroke={COLORS[d.name]} strokeWidth="28"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return el;
          })}
        </g>
        <text x="100" y="98" textAnchor="middle" className="d-label">Spent</text>
        <text x="100" y="120" textAnchor="middle" className="d-value">{money(total)}</text>
      </svg>
      <ul>
        {data.map((d) => (
          <li key={d.name}><i style={{ background: COLORS[d.name] }} />{d.name}<b>{Math.round((d.value / total) * 100)}%</b></li>
        ))}
      </ul>
    </div>
  );
}

export function Bars({ data }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));
  const h = 150;
  return (
    <svg viewBox="0 0 360 190" className="bars" role="img" aria-label="Income and expenses by month">
      {data.map((d, i) => {
        const x = 12 + i * 58;
        return (
          <g key={d.key}>
            <rect x={x} y={h - (d.income / max) * h} width="22" height={(d.income / max) * h} rx="4" fill="var(--good)">
              <title>{`${d.label} income ${money(d.income)}`}</title>
            </rect>
            <rect x={x + 25} y={h - (d.expense / max) * h} width="22" height={(d.expense / max) * h} rx="4" fill="var(--bad)">
              <title>{`${d.label} expenses ${money(d.expense)}`}</title>
            </rect>
            <text x={x + 24} y="172" textAnchor="middle" className="axis">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}
