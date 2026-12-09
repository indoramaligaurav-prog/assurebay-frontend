// Shared tokens + helpers for the buyer Messages page (new files only; the Messages widget is untouched).

export const INK = '#15171A';
export const MUTED = '#676D76';
export const LINE = '#E1E4E8';
export const NEUTRAL = '#F7F8FA';
export const BRAND = '#EC5800';
export const BRAND_FILL = '#F28748';
export const BRAND_FILL_HOVER = '#EF7632';
export const SOFT = 'rgba(236,88,0,.10)';
export const HEADER_BG = '#F0F4F8';
export const HEADER_LINE = '#D5DFE9';
export const SELECTED = '#E5EDF5';
export const ACCENT = '#405D7B';
export const CANVAS = '#FAFBFC';

export const PREDEFINED_MESSAGES = [
  { key: 'price_request', label: 'Can you share your best price?' },
  { key: 'delivery_time', label: 'What is the expected delivery time?' },
  { key: 'bulk_discount', label: 'Is bulk discount available?' },
  { key: 'availability', label: 'Is this item available in stock?' }
];

export const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('') || 'S';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const formatStamp = (date) => {
  if (!date) return '';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return '';
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]} · ${hh}:${mm}`;
};

export const formatTime = (date) =>
  date ? new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

export const formatDateLabel = (date) => {
  if (!date) return '';
  const v = new Date(date);
  if (Number.isNaN(v.getTime())) return '';
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (v.toDateString() === today.toDateString()) return 'Today';
  if (v.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return v.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
};

export const getQuoteStatusStyles = (status) => {
  if (status === 'pending') return { bgcolor: '#fbf2e4', color: '#906337' };
  if (status === 'accepted') return { bgcolor: '#edf5ee', color: '#376f54' };
  return { bgcolor: '#f0f1f2', color: '#69737b' };
};

/* "seen" markers live in this browser only (own key, so the widget is not affected) */
const SEEN_KEY = 'wreeo_messages_page_seen';

export const readSeen = () => {
  try {
    return JSON.parse(window.localStorage.getItem(SEEN_KEY) || '{}') || {};
  } catch {
    return {};
  }
};

export const writeSeen = (seen) => {
  try {
    window.localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
  } catch {
    /* storage unavailable: ignore */
  }
};
