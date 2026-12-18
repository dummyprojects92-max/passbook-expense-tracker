import { useEffect, useRef, useState } from 'react';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES, METHODS } from '../lib/categories.js';
import { uid } from '../lib/format.js';
import { Close } from './Icons.jsx';

export default function EntryForm({ initial, defaultDate, onSave, onDelete, onClose }) {
  const ref = useRef(null);
  const amountRef = useRef(null);
  const isEdit = Boolean(initial.id);

  const [type, setType] = useState(initial.type ?? 'debit');
  const [amount, setAmount] = useState(initial.amount != null ? String(initial.amount) : '');
  const [category, setCategory] = useState(initial.category ?? 'food');
  const [date, setDate] = useState(initial.date ?? defaultDate);
  const [method, setMethod] = useState(initial.method ?? 'UPI');
  const [note, setNote] = useState(initial.note ?? '');
  const [error, setError] = useState('');

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    amountRef.current?.focus();
  }, []);

  const cats = type === 'debit' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;

  const switchType = (t) => {
    setType(t);
    const list = t === 'debit' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
    if (!list.some((c) => c.id === category)) setCategory(list[0].id);
  };

  const submit = (e) => {
    e.preventDefault();
    const value = Math.round(parseFloat(amount.replace(/[,\s₹]/g, '')) * 100) / 100;
    if (!value || value <= 0) return setError('Enter an amount greater than zero.');
    if (!date) return setError('Pick a date for this entry.');
    onSave({
      id: initial.id ?? uid(),
      createdAt: initial.createdAt ?? Date.now(),
      type,
      amount: value,
      category,
      date,
      method,
      note: note.trim(),
    });
  };

  return (
    <dialog
      ref={ref}
      className="sheet-dialog"
      aria-labelledby="entry-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <form className="entry-form" onSubmit={submit} noValidate>
        <header className="entry-head">
          <h2 id="entry-title">{isEdit ? 'Edit entry' : 'New entry'}</h2>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
            <Close />
          </button>
        </header>

        <fieldset className="segmented">
          <legend className="sr-only">Entry type</legend>
          <label className="seg-out">
            <input type="radio" name="type" checked={type === 'debit'} onChange={() => switchType('debit')} />
            Money out
          </label>
          <label className="seg-in">
            <input type="radio" name="type" checked={type === 'credit'} onChange={() => switchType('credit')} />
            Money in
          </label>
        </fieldset>

        <label className="field">
          <span className="field-label">Amount</span>
          <span className="amount-input" data-type={type}>
            <span aria-hidden="true">₹</span>
            <input
              ref={amountRef}
              inputMode="decimal"
              autoComplete="off"
              placeholder="0"
              value={amount}
              aria-invalid={Boolean(error) || undefined}
              onChange={(e) => {
                setAmount(e.target.value);
                setError('');
              }}
            />
          </span>
        </label>

        <fieldset className="field">
          <legend className="field-label">Category</legend>
          <div className="chips">
            {cats.map((c) => (
              <label key={c.id} className="chip">
                <input
                  type="radio"
                  name="category"
                  value={c.id}
                  checked={category === c.id}
                  onChange={() => setCategory(c.id)}
                />
                <span className="dot" style={{ '--c': c.color }} />
                {c.label}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="field-row">
          <label className="field">
            <span className="field-label">Date</span>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label className="field">
            <span className="field-label">{type === 'debit' ? 'Paid with' : 'Received by'}</span>
            <select value={method} onChange={(e) => setMethod(e.target.value)}>
              {METHODS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
        </div>

        <label className="field">
          <span className="field-label">Note <span className="optional">optional</span></span>
          <input
            type="text"
            maxLength={80}
            value={note}
            placeholder={type === 'debit' ? 'e.g. Lunch with the team' : 'e.g. Monthly salary'}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>

        {error && <p className="form-error" role="alert">{error}</p>}

        <footer className="entry-foot">
          {isEdit && (
            <button type="button" className="btn btn-danger-quiet" onClick={() => onDelete(initial)}>
              Delete entry
            </button>
          )}
          <span className="spacer" />
          <button type="button" className="btn btn-quiet" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary">{isEdit ? 'Save changes' : 'Add entry'}</button>
        </footer>
      </form>
    </dialog>
  );
}
