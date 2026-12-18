import { useCallback, useEffect, useMemo, useState } from 'react';
import { usePersistentState } from './lib/storage.js';
import { DEFAULT_BUDGETS, catById } from './lib/categories.js';
import { money, monthKey, monthLabel, shiftMonth, shortDate, todayISO } from './lib/format.js';
import { sampleEntries } from './lib/sample.js';
import { exportCSV } from './lib/csv.js';
import Ledger from './components/Ledger.jsx';
import EntryForm from './components/EntryForm.jsx';
import SpendCalendar from './components/SpendCalendar.jsx';
import Categories from './components/Categories.jsx';
import Toast from './components/Toast.jsx';
import { ChevronLeft, ChevronRight, Download, Logo, Plus } from './components/Icons.jsx';

const signed = (e) => (e.type === 'credit' ? e.amount : -e.amount);
const byDate = (a, b) => a.date.localeCompare(b.date) || (a.createdAt ?? 0) - (b.createdAt ?? 0);
const stripBalance = ({ balance, ...entry }) => entry;

export default function App() {
  const [entries, setEntries] = usePersistentState('passbook:entries', sampleEntries);
  const [isSample, setIsSample] = usePersistentState('passbook:sample', true);
  const [budgets, setBudgets] = usePersistentState('passbook:budgets', DEFAULT_BUDGETS);
  const [opening, setOpening] = usePersistentState('passbook:opening', '25000');

  const currentMonth = monthKey(todayISO());
  const [month, setMonth] = useState(currentMonth);
  const [day, setDay] = useState(null);
  const [cat, setCat] = useState(null);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, action) => setToast({ id: Date.now(), message, action }), []);
  const clearToast = useCallback(() => setToast(null), []);

  const goToMonth = (key) => {
    setMonth(key);
    setDay(null);
  };

  /* ---------- derived ledger ---------- */
  const monthEntries = useMemo(
    () => entries.filter((e) => monthKey(e.date) === month).sort(byDate),
    [entries, month]
  );

  const broughtForward = useMemo(
    () =>
      entries
        .filter((e) => e.date < `${month}-01`)
        .reduce((sum, e) => sum + signed(e), Number(opening) || 0),
    [entries, month, opening]
  );

  const { rows, moneyIn, moneyOut } = useMemo(() => {
    let balance = broughtForward;
    let moneyIn = 0;
    let moneyOut = 0;
    const rows = monthEntries.map((e) => {
      balance += signed(e);
      if (e.type === 'credit') moneyIn += e.amount;
      else moneyOut += e.amount;
      return { ...e, balance };
    });
    return { rows, moneyIn, moneyOut };
  }, [monthEntries, broughtForward]);

  const net = moneyIn - moneyOut;
  const closing = broughtForward + net;

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (!day || r.date === day) &&
        (!cat || r.category === cat) &&
        (!q || `${r.note} ${catById[r.category]?.label ?? ''} ${r.method}`.toLowerCase().includes(q))
    );
  }, [rows, day, cat, query]);

  const filters = [
    day && { key: 'day', label: shortDate(day), clear: () => setDay(null) },
    cat && { key: 'cat', label: catById[cat]?.label ?? cat, clear: () => setCat(null) },
  ].filter(Boolean);

  /* ---------- actions ---------- */
  const save = (entry) => {
    const isNew = !entries.some((e) => e.id === entry.id);
    setEntries((list) => (isNew ? [...list, entry] : list.map((e) => (e.id === entry.id ? entry : e))));
    setEditing(null);
    if (monthKey(entry.date) !== month) goToMonth(monthKey(entry.date));
    notify(isNew ? 'Entry added' : 'Changes saved');
  };

  const remove = (entry) => {
    const clean = stripBalance(entry);
    setEntries((list) => list.filter((e) => e.id !== clean.id));
    setEditing(null);
    notify('Entry deleted', { label: 'Undo', run: () => setEntries((list) => [...list, clean]) });
  };

  const startFresh = () => {
    setEntries([]);
    setIsSample(false);
    setOpening('0');
    notify('Passbook cleared. Add your first entry.');
  };

  const loadSample = () => {
    setEntries(sampleEntries());
    setIsSample(true);
    goToMonth(currentMonth);
    notify('Sample data loaded');
  };

  // Two-step erase instead of window.confirm (blocked in sandboxed hosts).
  const [confirmErase, setConfirmErase] = useState(false);
  useEffect(() => {
    if (!confirmErase) return;
    const t = setTimeout(() => setConfirmErase(false), 4000);
    return () => clearTimeout(t);
  }, [confirmErase]);

  const eraseAll = () => {
    if (!confirmErase) return setConfirmErase(true);
    setConfirmErase(false);
    setEntries([]);
    setIsSample(false);
    notify('All entries erased');
  };

  const doExport = async () => {
    const result = await exportCSV(entries);
    if (result === 'copied') notify('CSV copied. Paste it into Excel or Google Sheets.');
    else if (result === 'failed') notify('Couldn’t export here. Open the app in its own tab and try again.');
  };

  // "N" opens a new entry from anywhere except form fields.
  useEffect(() => {
    const onKey = (ev) => {
      if (ev.key.toLowerCase() !== 'n' || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (ev.target.closest?.('input, textarea, select, [contenteditable], dialog')) return;
      ev.preventDefault();
      setEditing({});
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const defaultDate = day ?? (month === currentMonth ? todayISO() : `${month}-01`);

  return (
    <div className="app">
      <header className="masthead">
        <a className="brand" href="./">
          <Logo />
          <span>Passbook</span>
        </a>
        <div className="masthead-actions">
          <button className="btn btn-quiet" onClick={doExport} disabled={!entries.length}>
            <Download />
            <span className="hide-sm">Export CSV</span>
          </button>
          <button className="btn btn-primary" onClick={() => setEditing({})}>
            <Plus />
            New entry
            <kbd aria-hidden="true">N</kbd>
          </button>
        </div>
      </header>

      {isSample && entries.length > 0 && (
        <div className="notice" role="note">
          <p>These are sample entries so you can look around. Everything is stored only in this browser.</p>
          <button className="btn btn-quiet btn-small" onClick={startFresh}>Start with an empty passbook</button>
        </div>
      )}

      <section className="period" aria-label="Selected month">
        <div className="period-title">
          <h1>
            <span className="period-month">{monthLabel(month)}</span>{' '}
            <span className="period-year">{month.slice(0, 4)}</span>
          </h1>
          <div className="period-nav">
            {month !== currentMonth && (
              <button className="btn btn-quiet btn-small" onClick={() => goToMonth(currentMonth)}>
                Back to this month
              </button>
            )}
            <button className="icon-btn icon-btn-ring" onClick={() => goToMonth(shiftMonth(month, -1))} aria-label="Previous month">
              <ChevronLeft />
            </button>
            <button className="icon-btn icon-btn-ring" onClick={() => goToMonth(shiftMonth(month, 1))} aria-label="Next month">
              <ChevronRight />
            </button>
          </div>
        </div>

        <dl className="figures">
          <div>
            <dt>Money in</dt>
            <dd className="credit">{money(moneyIn)}</dd>
          </div>
          <div>
            <dt>Money out</dt>
            <dd className="debit">{money(moneyOut)}</dd>
          </div>
          <div>
            <dt>Net this month</dt>
            <dd>{net < 0 ? '−' : '+'}{money(Math.abs(net))}</dd>
          </div>
          <div>
            <dt>Closing balance</dt>
            <dd className={closing < 0 ? 'debit' : undefined}>{money(closing)}</dd>
          </div>
        </dl>
      </section>

      <main className="layout">
        <Ledger
          rows={visibleRows}
          monthHasEntries={rows.length > 0}
          hasAnyEntries={entries.length > 0}
          monthName={monthLabel(month)}
          broughtForward={broughtForward}
          closing={closing}
          filters={filters}
          query={query}
          onQuery={setQuery}
          onClearFilters={() => {
            setDay(null);
            setCat(null);
            setQuery('');
          }}
          onEdit={(r) => setEditing(stripBalance(r))}
          onDelete={remove}
          onNew={() => setEditing({})}
          onLoadSample={loadSample}
        />
        <aside className="side">
          <SpendCalendar month={month} rows={rows} selected={day} onSelect={setDay} />
          <Categories rows={rows} budgets={budgets} onBudgets={setBudgets} selected={cat} onSelect={setCat} />
        </aside>
      </main>

      <footer className="footer">
        <p>Your entries never leave this browser. Export a CSV to keep a copy.</p>
        <div className="footer-tools">
          <label className="opening">
            Opening balance
            <span className="budget-input">
              ₹
              <input
                inputMode="decimal"
                value={opening}
                onChange={(e) => setOpening(e.target.value.replace(/[^\d.-]/g, ''))}
              />
            </span>
          </label>
          <button className="link" onClick={loadSample}>Load sample data</button>
          <button className="link link-danger" onClick={eraseAll} disabled={!entries.length}>
            {confirmErase ? 'Click again to erase everything' : 'Erase all data'}
          </button>
        </div>
      </footer>

      {editing && (
        <EntryForm
          key={editing.id ?? 'new'}
          initial={editing}
          defaultDate={defaultDate}
          onSave={save}
          onDelete={remove}
          onClose={() => setEditing(null)}
        />
      )}
      <Toast toast={toast} onDone={clearToast} />
    </div>
  );
}
