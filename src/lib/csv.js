import { catById } from './categories.js';
import { todayISO } from './format.js';

const esc = (v) => {
  const s = String(v ?? '');
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export function buildCSV(entries) {
  const head = ['Date', 'Type', 'Category', 'Note', 'Paid with', 'Amount (INR)'];
  const lines = [...entries]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((e) =>
      [
        e.date,
        e.type === 'credit' ? 'Money in' : 'Money out',
        catById[e.category]?.label ?? e.category,
        e.note,
        e.method,
        e.type === 'credit' ? e.amount : -e.amount,
      ]
        .map(esc)
        .join(',')
    );

  return [head.join(','), ...lines].join('\n');
}

// Embedded/sandboxed hosts (e.g. inside an iframe) block downloads, so copy instead.
const isFramed = () => {
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
};

/** Downloads a CSV, or copies it to the clipboard where downloads are blocked. Returns 'downloaded' | 'copied' | 'failed'. */
export async function exportCSV(entries) {
  const csv = buildCSV(entries);
  if (isFramed()) {
    try {
      await navigator.clipboard.writeText(csv);
      return 'copied';
    } catch {
      return 'failed';
    }
  }
  // BOM so Excel opens the ₹ and other characters correctly.
  const blob = new Blob(['\ufeff' + csv], {
    type: 'text/csv;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `passbook-${todayISO()}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
  return 'downloaded';
}
