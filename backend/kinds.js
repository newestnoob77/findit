// What people can put on the map, and the word each kind lends to a title.
const NAMES = { shop: 'Shop', food: 'Food', learn: 'Study', view: 'Scenic', place: 'City', event: 'Event', wildlife: 'Wildlife' };
export const KINDS = Object.keys(NAMES);

// First finds of one kind needed for each title. Titles say what someone knows ("Food local"), never a score.
const STEPS = [[1, 'finder'], [5, 'local'], [15, 'guide']];

export function titleOf(kind, count) {
  const step = STEPS.findLast(([n]) => count >= n);
  return step ? `${NAMES[kind]} ${step[1]}` : null;
}

// Every kind with this person's title in it and what comes next, the one they know best first.
export function knowledge(places) {
  return KINDS.map((kind) => {
    const count = places.filter((p) => p.kind === kind).length;
    const next = STEPS.find(([n]) => n > count);
    return { kind, count, title: titleOf(kind, count), next: next ? { title: titleOf(kind, next[0]), more: next[0] - count } : null };
  }).sort((a, b) => b.count - a.count);
}
