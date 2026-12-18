import { daysInMonth, money, monthLabel, pad, parseISO, shortDate, todayISO } from '../lib/format.js';

const DOW = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

export default function SpendCalendar({ month, rows, selected, onSelect }) {
  const n = daysInMonth(month);
  const offset = (parseISO(`${month}-01`).getDay() + 6) % 7; // weeks start Monday
  const spend = Array(n).fill(0);
  rows.forEach((r) => {
    if (r.type === 'debit') spend[Number(r.date.slice(8)) - 1] += r.amount;
  });

  const today = todayISO();
  const thisMonth = today.slice(0, 7);
  const elapsed = month < thisMonth ? n : month === thisMonth ? Number(today.slice(8)) : 0;
  const total = spend.reduce((a, b) => a + b, 0);
  const max = Math.max(0, ...spend);
  const peakDay = max > 0 ? spend.indexOf(max) + 1 : null;
  // Rank-based shading so one big rent day doesn't wash out every other day.
  const ranked = spend.filter((v) => v > 0).sort((a, b) => a - b);
  const level = (v) =>
    v <= 0 ? 0 : 1 + Math.min(3, Math.floor((ranked.indexOf(v) / ranked.length) * 4));

  return (
    <section className="panel calendar" aria-labelledby="cal-title">
      <div className="panel-head">
        <h2 id="cal-title">Daily spending</h2>
        {selected && (
          <button className="link" onClick={() => onSelect(null)}>Show all days</button>
        )}
      </div>

      <div className="cal-grid" role="group" aria-label={`Spending by day in ${monthLabel(month)}`}>
        {DOW.map((d, i) => (
          <span key={i} className="cal-dow" aria-hidden="true">{d}</span>
        ))}
        {Array.from({ length: offset }, (_, i) => (
          <span key={`blank-${i}`} aria-hidden="true" />
        ))}
        {spend.map((v, i) => {
          const iso = `${month}-${pad(i + 1)}`;
          return (
            <button
              key={iso}
              className="cal-day"
              data-level={level(v)}
              data-today={iso === today || undefined}
              data-future={iso > today || undefined}
              aria-pressed={selected === iso}
              aria-label={`${shortDate(iso)}: ${v ? `${money(v)} spent` : 'nothing spent'}`}
              title={v ? `${shortDate(iso)} · ${money(v)}` : shortDate(iso)}
              onClick={() => onSelect(selected === iso ? null : iso)}
            >
              {i + 1}
            </button>
          );
        })}
      </div>

      <div className="cal-foot">
        {elapsed > 0 && (
          <p><strong>{money(Math.round(total / elapsed))}</strong> a day on average</p>
        )}
        {peakDay && (
          <p><strong>{money(max)}</strong> on {shortDate(`${month}-${pad(peakDay)}`)}, the biggest day</p>
        )}
        <div className="cal-legend" aria-hidden="true">
          <span>Less</span>
          {[0, 1, 2, 3, 4].map((l) => <i key={l} data-level={l} />)}
          <span>More</span>
        </div>
      </div>
    </section>
  );
}
