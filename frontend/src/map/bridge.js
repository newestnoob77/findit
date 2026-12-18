import { useRef } from 'react';

// What the app can tell the map page. Each is sent once when the page is ready and again whenever it changes.
const KEYS = ['view', 'fly', 'fit', 'route', 'pins', 'focus', 'me', 'foot', 'interactive'];

export function useMapBridge(props, post) {
  const ready = useRef(false);
  const sent = useRef({});
  const latest = useRef(props);
  latest.current = props;

  const sync = () => {
    if (!ready.current) return;
    for (const k of KEYS) {
      const value = latest.current[k] ?? null;
      const json = JSON.stringify(value);
      if (sent.current[k] === json) continue;
      sent.current[k] = json;
      post({ type: k, value });
    }
  };

  const onEvent = (m) => {
    const p = latest.current;
    if (m.type === 'ready') { ready.current = true; sent.current = {}; sync(); p.onReady?.(); }
    else if (m.type === 'pin') p.onPinPress?.(m.id);
    else if (m.type === 'move') p.onMove?.(m);
    else if (m.type === 'tap') p.onTap?.();
    else if (m.type === 'error' && __DEV__) console.warn('map:', m.message);
  };

  return { sync, onEvent };
}
