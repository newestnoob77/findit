const M_PER_DEG = 111320;

export function distM(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}

export const isLatLng = (p) =>
  p && Number.isFinite(p.lat) && Number.isFinite(p.lng) && Math.abs(p.lat) <= 90 && Math.abs(p.lng) <= 180;

// Box around a point, for "places within km" queries.
export function bbox({ lat, lng }, km) {
  const dLat = (km * 1000) / M_PER_DEG;
  const dLng = dLat / Math.cos((lat * Math.PI) / 180);
  return { minLat: lat - dLat, maxLat: lat + dLat, minLng: lng - dLng, maxLng: lng + dLng };
}

// Same place id always gets the same offset, so a hidden spot doesn't jump around between loads.
export function jitter(id, metres) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) | 0;
  const angle = ((h >>> 0) % 360) * (Math.PI / 180);
  const r = (metres * (((h >>> 9) % 100) / 100 + 0.5)) / 1.5;
  return { dLat: (r * Math.sin(angle)) / M_PER_DEG, dLng: (r * Math.cos(angle)) / M_PER_DEG };
}
