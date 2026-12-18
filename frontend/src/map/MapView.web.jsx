import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { MAP_HTML } from './mapHtml';
import { useMapBridge } from './bridge';

// Web: the same map page in an iframe, loaded from a blob URL. A blob page shares this origin, so the app can call
// into it directly, and MapLibre's worker accepts its messages (it drops them from srcdoc pages, whose origin is "null").
let src;
const pageUrl = () => (src ??= URL.createObjectURL(new Blob([MAP_HTML], { type: 'text/html' })));

export default function MapView({ style, ...props }) {
  const ref = useRef(null);
  const { sync, onEvent } = useMapBridge(props, (m) => ref.current?.contentWindow?.onApp?.(m));
  const handler = useRef(onEvent);
  handler.current = onEvent;
  useEffect(sync);
  useEffect(() => {
    const listen = (e) => {
      if (e.source === ref.current?.contentWindow && e.data?.findit) handler.current(JSON.parse(e.data.findit));
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);
  return (
    <View style={[{ flex: 1, backgroundColor: '#F1F2F4' }, style]}>
      <iframe ref={ref} src={pageUrl()} title="Map" style={{ border: 0, width: '100%', height: '100%', display: 'block' }} />
    </View>
  );
}
