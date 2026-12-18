const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
};

export const Logo = () => (
  <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
    <rect x="5" y="3" width="22" height="26" rx="3" fill="#16264A" />
    <rect x="5" y="3" width="5" height="26" rx="2" fill="#2B3F6E" />
    <path d="M13 10h10M13 15h10M13 20h6" stroke="#E6EEEB" strokeWidth="2" strokeLinecap="round" />
  </svg>
);
export const ChevronLeft = () => <svg {...base}><path d="m15 18-6-6 6-6" /></svg>;
export const ChevronRight = () => <svg {...base}><path d="m9 18 6-6-6-6" /></svg>;
export const Plus = () => <svg {...base}><path d="M12 5v14M5 12h14" /></svg>;
export const Download = () => <svg {...base}><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></svg>;
export const Search = () => <svg {...base} width="16" height="16"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
export const Close = () => <svg {...base} width="16" height="16"><path d="M18 6 6 18M6 6l12 12" /></svg>;
export const Trash = () => (
  <svg {...base} width="16" height="16"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
);
