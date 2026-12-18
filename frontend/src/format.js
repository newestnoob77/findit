export function distance(m) {
  if (m == null) return '';
  return m < 1000 ? `${Math.max(10, Math.round(m / 10) * 10)} m` : `${(m / 1000).toFixed(1)} km`;
}

export function distM(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

export const count = (n, one) => `${n} ${one}${n === 1 ? '' : 's'}`;

// The sentence on the Global map: "2 offers and 4 new things near you, 1 event tonight". Only says what is there.
export function newsLine({ offers, fresh, events, near }) {
  const news = [['offer', offers, 'offer'], ['new', fresh, 'new thing']].filter(([, n]) => n).map(([id, n, word]) => ({ id, text: count(n, word) }));
  const tonight = events ? [{ id: 'events', text: `${count(events, 'event')} tonight` }] : [];
  if (!news.length) return [{ id: 'quiet', text: 'Nothing new' }, { id: 'near', text: near, after: '.' }, ...(events ? tonight : [{ id: 'add', text: 'Add a find' }])];
  if (news.length > 1) news[0].after = ' and';
  return [...news, { id: 'near', text: near, after: events ? ',' : '' }, ...tonight];
}

export const minutes = (sec) => `${Math.max(1, Math.round(sec / 60))} min`;

export function time(date) {
  const d = new Date(date);
  const h = d.getHours();
  const m = d.getMinutes();
  return `${h % 12 || 12}${m ? `:${String(m).padStart(2, '0')}` : ''} ${h < 12 ? 'am' : 'pm'}`;
}

// "Until 9 pm" today, "Until Sat 9 pm" later in the week.
export function until(date) {
  const d = new Date(date);
  const sameDay = d.toDateString() === new Date().toDateString();
  return `Until ${sameDay ? '' : `${d.toLocaleDateString('en-IN', { weekday: 'short' })} `}${time(d)}`;
}

export const day = (date) => new Date(date).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });

// Same kinds as backend/kinds.js: [value, label, icon].
export const KINDS = [
  ['shop', 'Shop', 'store'], ['food', 'Food', 'bowl'], ['learn', 'Learn', 'book'], ['view', 'View', 'view'],
  ['place', 'Place', 'pin'], ['event', 'Event', 'cal'], ['wildlife', 'Wildlife', 'leaf'],
];
export const kindName = (k) => KINDS.find(([v]) => v === k)?.[1] ?? 'Place';

// Kochi autos: ₹30 for the first 1.5 km, then ₹15 a km. shortcut: fixed Kochi fare; per-city fares when findit grows.
export const autoFare = (m) => 30 + Math.max(0, Math.ceil((m - 1500) / 1000)) * 15;
