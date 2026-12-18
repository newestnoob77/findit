import { useEffect, useRef } from 'react';
import { WebView } from 'react-native-webview';
import { MAP_HTML } from './mapHtml';
import { useMapBridge } from './bridge';

// Phone: the map page in a WebView. Props: view, fly, fit, route, pins, focus, me, foot, interactive,
// onReady, onPinPress(id), onMove({lat, lng, zoom}), onTap.
export default function MapView({ style, ...props }) {
  const ref = useRef(null);
  const { sync, onEvent } = useMapBridge(props, (m) => ref.current?.injectJavaScript(`window.onApp(${JSON.stringify(m)});true;`));
  useEffect(sync);
  return (
    <WebView
      ref={ref}
      // A real origin for the page: MapLibre's worker drops messages from pages whose origin is "null" (about:blank).
      source={{ html: MAP_HTML, baseUrl: 'http://localhost/' }}
      originWhitelist={['*']}
      onMessage={(e) => onEvent(JSON.parse(e.nativeEvent.data))}
      style={[{ flex: 1, backgroundColor: '#F1F2F4' }, style]}
      scrollEnabled={false}
      bounces={false}
      overScrollMode="never"
      setSupportMultipleWindows={false}
      mixedContentMode="always"
    />
  );
}
