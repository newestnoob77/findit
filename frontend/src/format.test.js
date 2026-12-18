import { autoFare, count, distance, newsLine, time, distM } from './format';

test('distance and time read the way the brand book writes them', () => {
  expect(distance(683)).toBe('680 m');
  expect(distance(2140)).toBe('2.1 km');
  expect(time(new Date(2026, 0, 1, 21, 0))).toBe('9 pm');
  expect(time(new Date(2026, 0, 1, 6, 30))).toBe('6:30 am');
});

test('auto fare and distance maths', () => {
  expect(autoFare(900)).toBe(30);
  expect(autoFare(2400)).toBe(45);
  expect(Math.round(distM({ lat: 9.98, lng: 76.28 }, { lat: 9.98, lng: 76.29 }))).toBeGreaterThan(1090);
});

test('the map line says only what is there', () => {
  const say = (x) => newsLine({ offers: 0, fresh: 0, events: 0, near: 'near you', ...x }).map((p) => p.text + (p.after ?? '')).join(' ');
  expect(say({ offers: 2, fresh: 1, events: 1 })).toBe('2 offers and 1 new thing near you, 1 event tonight');
  expect(say({ fresh: 3 })).toBe('3 new things near you');
  expect(say({ events: 2 })).toBe('Nothing new near you. 2 events tonight');
  expect(say({})).toBe('Nothing new near you. Add a find');
  expect(count(1, 'place')).toBe('1 place');
});
