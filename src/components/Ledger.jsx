import { catById } from '../lib/categories.js';
import { plain, shortDate } from '../lib/format.js';
import { Close, Search, Trash } from './Icons.jsx';

export default function Ledger({
  rows,
  monthHasEntries,
  hasAnyEntries,
  monthName,
  broughtForward,
  closing,
  filters,
  query,
  onQuery,
  onClearFilters,
  onEdit,
  onDelete,
  onNew,
  onLoadSample,
}) {
  const filtered = filters.length > 0 || query.trim() !== '';

  return (
    <section className="panel ledger" aria-labelledby="ledger-title">
      <div className="panel-head">
        <h2 id="ledger-title">Entries</h2>
        {monthHasEntries && (
          <label className="search">
            <Search />
            <span className="sr-only">Search entries</span>
            <input
              type="search"
              placeholder="Search notes, categories, UPI…"
              value={query}
              onChange={(e) => onQuery(e.target.value)}
            />
          </label>
        )}
      </div>

      {filters.length > 0 && (
        <div className="filters" aria-label="Active filters">
          {filters.map((f) => (
            <button key={f.key} className="chip chip-active" onClick={f.clear} aria-label={`Remove filter: ${f.label}`}>
              {f.label}
              <Close />
            </button>
          ))}
        </div>
      )}

      {!monthHasEntries ? (
        <div className="empty">
          <h3>Nothing recorded for {monthName}</h3>
          <p>Add what you spent or received and the balance updates as you go.</p>
          <div className="empty-actions">
            <button className="btn btn-primary" onClick={onNew}>Add an entry</button>
            {!hasAnyEntries && (
              <button className="btn btn-quiet" onClick={onLoadSample}>Load sample data</button>
            )}
          </div>
        </div>
      ) : (
        <table className="ledger-table">
          <thead>
            <tr>
              <th scope="col">Date</th>
              <th scope="col">Particulars</th>
              <th scope="col" className="num">Withdrawal</th>
              <th scope="col" className="num">Deposit</th>
              <th scope="col" className="num">Balance</th>
              <th scope="col"><span className="sr-only">Actions</span></th>
            </tr>
          </thead>
          <tbody>
            {!filtered && (
              <tr className="carry">
                <td />
                <td className="particulars">Brought forward</td>
                <td />
                <td />
                <td className={`num bal${broughtForward < 0 ? ' neg' : ''}`}>{plain(broughtForward)}</td>
                <td />
              </tr>
            )}

            {rows.map((r) => {
              const c = catById[r.category] ?? { label: r.category, color: '#7A8B8F' };
              const title = r.note || c.label;
              return (
                <tr key={r.id} className={r.type}>
                  <td className="date">
                    <time dateTime={r.date}>{shortDate(r.date)}</time>
                  </td>
                  <td className="particulars">
                    <button className="particulars-btn" onClick={() => onEdit(r)} aria-label={`Edit ${title}`}>
                      <span className="note">{title}</span>
                      <span className="meta">
                        <span className="dot" style={{ '--c': c.color }} />
                        {c.label}
                        {r.method && <span className="meta-sep">{r.method}</span>}
                      </span>
                    </button>
                  </td>
                  <td className="num out">{r.type === 'debit' ? plain(r.amount) : ''}</td>
                  <td className="num in">{r.type === 'credit' ? plain(r.amount) : ''}</td>
                  <td className={`num bal${r.balance < 0 ? ' neg' : ''}`}>{plain(r.balance)}</td>
                  <td className="actions">
                    <button className="icon-btn" onClick={() => onDelete(r)} aria-label={`Delete ${title}`}>
                      <Trash />
                    </button>
                  </td>
                </tr>
              );
            })}

            {rows.length === 0 && (
              <tr className="no-match">
                <td colSpan={6}>
                  No entries match.{' '}
                  <button className="link" onClick={onClearFilters}>Clear search and filters</button>
                </td>
              </tr>
            )}

            {!filtered && (
              <tr className="carry">
                <td />
                <td className="particulars">Carried forward</td>
                <td />
                <td />
                <td className={`num bal${closing < 0 ? ' neg' : ''}`}>{plain(closing)}</td>
                <td />
              </tr>
            )}
          </tbody>
        </table>
      )}
    </section>
  );
}
