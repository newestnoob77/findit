import { useEffect, useState } from 'react';
import * as Location from 'expo-location';

// Where the phone is, kept fresh while the screen is open. status: 'checking' | 'granted' | 'denied'.
export function useWhere({ watch = true } = {}) {
  const [where, setWhere] = useState(null);
  const [status, setStatus] = useState('checking');
  const [tries, setTries] = useState(0);

  useEffect(() => {
    let sub;
    let live = true;
    (async () => {
      const { granted } = await Location.getForegroundPermissionsAsync().catch(() => ({ granted: false }));
      if (!live) return;
      setStatus(granted ? 'granted' : 'denied');
      if (!granted) return;
      const set = (p) => live && setWhere({ lat: p.coords.latitude, lng: p.coords.longitude, at: p.timestamp });
      const last = await Location.getLastKnownPositionAsync().catch(() => null);
      if (last) set(last);
      if (watch) {
        sub = await Location.watchPositionAsync({ accuracy: Location.Accuracy.High, distanceInterval: 8, timeInterval: 4000 }, set)
          .catch(() => null);
        if (!live) sub?.remove();
      } else {
        const now = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }).catch(() => null);
        if (now) set(now);
      }
    })();
    return () => { live = false; sub?.remove(); };
  }, [watch, tries]);

  return { where, status, retry: () => setTries((n) => n + 1) };
}

export async function askForLocation() {
  const { granted } = await Location.requestForegroundPermissionsAsync().catch(() => ({ granted: false }));
  return granted;
}
