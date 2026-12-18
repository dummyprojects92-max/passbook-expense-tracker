import { useState } from 'react';
import { EXPENSE_CATEGORIES } from '../lib/categories.js';
import { money } from '../lib/format.js';

export default function Categories({ rows, budgets, onBudgets, selected, onSelect }) {
  const [editing, setEditing] = useState(false);

  const spent = {};
  rows.forEach((r) => {
    if (r.type === 'debit') spent[r.category] = (spent[r.category] || 0) + r.amount;
  });

  const list = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    spent: spent[c.id] || 0,
    budget: Number(budgets[c.id]) || 0,
  }))
    .filter((c) => editing || c.spent > 0 || c.budget > 0)
    .sort((a, b) => (editing ? 0 : b.spent - a.spent));

  const totalSpent = list.reduce((s, c) => s + c.spent, 0);
  const totalBudget = list.reduce((s, c) => s + c.budget, 0);

  return (
    <section className="panel cats" aria-labelledby="cats-title">
      <div className="panel-head">
        <h2 id="cats-title">Where it went</h2>
        <button className="link" onClick={() => setEditing((e) => !e)}>
          {editing ? 'Done' : 'Edit budgets'}
        </button>
      </div>

      {totalSpent > 0 && !editing && (
        <>
          <div className="strip" aria-hidden="true">
            {list.filter((c) => c.spent > 0).map((c) => (
              <span key={c.id} style={{ flexGrow: c.spent, background: c.color }} />
            ))}
          </div>
          <p className="strip-caption">
            {money(totalSpent)} spent
            {totalBudget > 0 && <> of {money(totalBudget)} budgeted</>}
          </p>
        </>
      )}

      {list.length === 0 ? (
        <p className="cat-empty">No spending this month.</p>
      ) : (
        <ul className="cat-list">
          {list.map((c) => {
            const over = c.budget > 0 && c.spent > c.budget;
            return (
              <li key={c.id}>
                {editing ? (
                  <label className="cat-row cat-edit">
                    <span className="dot" style={{ '--c': c.color }} />
                    <span className="cat-name">{c.label}</span>
                    <span className="budget-input">
                      ₹
                      <input
                        inputMode="numeric"
                        placeholder="No budget"
                        value={budgets[c.id] ?? ''}
                        onChange={(e) =>
                          onBudgets({ ...budgets, [c.id]: e.target.value.replace(/\D/g, '') })
                        }
                      />
                    </span>
                  </label>
                ) : (
                  <button
                    className="cat-row"
                    aria-pressed={selected === c.id}
                    onClick={() => onSelect(selected === c.id ? null : c.id)}
                  >
                    <span className="dot" style={{ '--c': c.color }} />
                    <span className="cat-name">{c.label}</span>
                    <span className="cat-amount">
                      {money(c.spent)}
                      {c.budget > 0 && <span className="cat-budget"> / {money(c.budget)}</span>}
                    </span>
                    {c.budget > 0 && (
                      <span className="bar" data-over={over || undefined}>
                        <span style={{ width: `${Math.min(c.spent / c.budget, 1) * 100}%`, '--c': c.color }} />
                      </span>
                    )}
                    {over ? (
                      <span className="cat-note over">{money(c.spent - c.budget)} over budget</span>
                    ) : c.budget > 0 ? (
                      <span className="cat-note">{money(c.budget - c.spent)} left</span>
                    ) : null}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
