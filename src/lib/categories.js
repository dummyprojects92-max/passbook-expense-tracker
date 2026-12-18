export const EXPENSE_CATEGORIES = [
  { id: 'food', label: 'Food & dining', color: '#D1495B' },
  { id: 'groceries', label: 'Groceries', color: '#3E8E5E' },
  { id: 'transport', label: 'Transport', color: '#3D5A80' },
  { id: 'bills', label: 'Rent & bills', color: '#6C5B7B' },
  { id: 'shopping', label: 'Shopping', color: '#D99A00' },
  { id: 'health', label: 'Health', color: '#2A9D8F' },
  { id: 'fun', label: 'Entertainment', color: '#A0527A' },
  { id: 'travel', label: 'Travel', color: '#4C8BB0' },
  { id: 'other', label: 'Other', color: '#7A8B8F' },
];

export const INCOME_CATEGORIES = [
  { id: 'salary', label: 'Salary', color: '#1D7454' },
  { id: 'freelance', label: 'Freelance', color: '#1D7454' },
  { id: 'refund', label: 'Refund', color: '#1D7454' },
  { id: 'gift', label: 'Gift', color: '#1D7454' },
  { id: 'other-in', label: 'Other income', color: '#1D7454' },
];

export const catById = Object.fromEntries(
  [...EXPENSE_CATEGORIES, ...INCOME_CATEGORIES].map((c) => [c.id, c])
);

export const METHODS = ['UPI', 'Card', 'Cash', 'Bank transfer'];

export const DEFAULT_BUDGETS = {
  food: 6000,
  groceries: 5000,
  transport: 3000,
  bills: 19000,
  shopping: 4000,
  health: 2500,
  fun: 2500,
  travel: 5000,
  other: 1500,
};
