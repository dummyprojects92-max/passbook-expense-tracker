import { pad, uid } from './format.js';

// Small seeded RNG so the sample month looks varied but stays stable per month.
function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

const pick = (r, list) => list[Math.floor(r() * list.length)];
const between = (r, lo, hi, step = 10) => Math.round((lo + r() * (hi - lo)) / step) * step;

const FIXED = [
  [1, 'credit', 92000, 'salary', 'Monthly salary', 'Bank transfer'],
  [2, 'debit', 16500, 'bills', 'Flat rent', 'Bank transfer'],
  [4, 'debit', 899, 'bills', 'Broadband', 'UPI'],
  [6, 'debit', 649, 'fun', 'Streaming subscriptions', 'Card'],
  [9, 'debit', 1450, 'bills', 'Electricity bill', 'UPI'],
  [11, 'debit', 2200, 'health', 'Gym membership', 'UPI'],
  [14, 'debit', 3499, 'shopping', 'Running shoes', 'Card'],
  [17, 'credit', 12000, 'freelance', 'Workshop honorarium', 'Bank transfer'],
  [19, 'debit', 4200, 'travel', 'Train tickets to Mumbai', 'UPI'],
  [23, 'debit', 1800, 'fun', 'Concert tickets', 'Card'],
  [26, 'credit', 740, 'refund', 'Order refund', 'UPI'],
];

const FOOD = ['Chai and vada pav', 'Swiggy dinner', 'Lunch with team', 'Biryani night', 'Café brunch', 'Zomato order', 'Misal pav'];
const GROCERIES = ['Blinkit groceries', 'Weekly vegetables', 'Zepto top-up', 'D-Mart run', 'Milk and bread'];
const TRANSPORT = ['Uber to office', 'Metro card recharge', 'Rapido ride', 'Petrol', 'Auto rickshaw'];

function month(year, monthIndex, lastDay) {
  const r = rng(year * 100 + monthIndex + 7);
  const iso = (d) => `${year}-${pad(monthIndex + 1)}-${pad(d)}`;
  const out = [];
  let t = new Date(year, monthIndex, 1).getTime();
  const add = (d, type, amount, category, note, method) =>
    out.push({ id: uid(), createdAt: t++, type, amount, date: iso(d), category, note, method });

  for (let d = 1; d <= lastDay; d++) {
    FIXED.filter((f) => f[0] === d).forEach((f) => add(...f));
    if (r() < 0.72) add(d, 'debit', between(r, 120, 680), 'food', pick(r, FOOD), 'UPI');
    if (d % 3 === 0 && r() < 0.85) add(d, 'debit', between(r, 380, 1900), 'groceries', pick(r, GROCERIES), pick(r, ['UPI', 'Card']));
    if (r() < 0.45) add(d, 'debit', between(r, 60, 420), 'transport', pick(r, TRANSPORT), pick(r, ['UPI', 'Cash']));
  }
  return out;
}

/** Last month in full plus this month up to today. */
export function sampleEntries(today = new Date()) {
  const y = today.getFullYear();
  const m = today.getMonth();
  const prev = new Date(y, m - 1, 1);
  const prevDays = new Date(prev.getFullYear(), prev.getMonth() + 1, 0).getDate();
  return [
    ...month(prev.getFullYear(), prev.getMonth(), prevDays),
    ...month(y, m, today.getDate()),
  ];
}
