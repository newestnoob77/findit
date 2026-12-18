// Directions from the public OSRM routers on routing.openstreetmap.de (foot, bike and car profiles).
// shortcut: the public demo servers have a fair-use limit; run our own OSRM or use a paid router before launch.
const PROFILES = { walk: 'routed-foot', bike: 'routed-bike', auto: 'routed-car' };

export async function getRoute(from, to, mode = 'walk') {
  const url = `https://routing.openstreetmap.de/${PROFILES[mode]}/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson&steps=${mode === 'walk'}`;
  const res = await fetch(url);
  const data = await res.json().catch(() => null);
  const r = data?.routes?.[0];
  if (!res.ok || !r) throw new Error('No route found');
  return {
    coords: [[from.lng, from.lat], ...r.geometry.coordinates, [to.lng, to.lat]], // joined to you and the spot, not just the road
    seconds: r.duration,
    metres: r.distance,
    steps: (r.legs?.[0]?.steps ?? []).map((s) => ({
      lng: s.maneuver.location[0], lat: s.maneuver.location[1],
      type: s.maneuver.type, modifier: s.maneuver.modifier, name: s.name,
    })),
  };
}

// "Turn right on Broadway", "Arrive", and so on, from an OSRM step.
export function instruction(step) {
  if (!step) return 'Head to the spot';
  const on = step.name ? ` on ${step.name}` : '';
  if (step.type === 'arrive') return 'Arrive at the spot';
  if (step.type === 'depart') return `Head ${step.modifier ?? 'out'}${on}`;
  if (step.modifier === 'straight') return `Go straight${on}`;
  if (step.modifier === 'uturn') return 'Turn around';
  if (step.modifier) return `${step.modifier.includes('slight') ? 'Bear' : 'Turn'} ${step.modifier.replace('slight ', '').replace('sharp ', '')}${on}`;
  return `Continue${on}`;
}
