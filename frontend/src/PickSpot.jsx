import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import MapView from './map/MapView';
import MapLine, { BareBtn } from './MapLine';
import { Btn, Photo } from './ui';
import { C, shadow } from './theme';

const PIN = 64;

// Put a find where it belongs: the photo stays in the middle and the map moves under it.
export default function PickSpot({ start, me, photo, onDone, onClose }) {
  const insets = useSafeAreaInsets();
  const [view] = useState({ lat: start.lat, lng: start.lng, zoom: 15 });
  const [spot, setSpot] = useState(view);
  return (
    <View style={{ flex: 1, backgroundColor: C.panel }}>
      <MapView view={view} me={me} foot={insets.bottom + 80} onMove={setSpot} />
      <View style={[StyleSheet.absoluteFill, st.middle]} pointerEvents="none">
        <Photo src={photo} style={st.pin} />
        <View style={st.tip} />
        <View style={{ height: PIN }} />
      </View>
      <View style={st.top} pointerEvents="box-none">
        <MapLine style={{ paddingTop: insets.top + 12 }} parts={[{ id: 'how', text: 'Move the map until your photo is on the spot' }]}
          left={<BareBtn name="close" label="Back without choosing" onPress={onClose} />} />
      </View>
      <View style={[st.bottom, { bottom: insets.bottom + 18 }]} pointerEvents="box-none">
        <Btn title="It’s here" onPress={() => onDone({ lat: spot.lat, lng: spot.lng })} style={{ width: '100%', maxWidth: 420 }} />
      </View>
    </View>
  );
}

const st = StyleSheet.create({
  middle: { alignItems: 'center', justifyContent: 'center' },
  pin: { width: PIN, height: PIN, borderRadius: PIN / 2, borderWidth: 3, borderColor: '#FFFFFF', ...shadow },
  tip: { width: 12, height: 12, borderRadius: 6, marginTop: -6, marginBottom: -6, backgroundColor: C.brand, borderWidth: 2, borderColor: '#FFFFFF' },
  top: { position: 'absolute', top: 0, left: 0, right: 0 },
  bottom: { position: 'absolute', left: 20, right: 20, alignItems: 'center' },
});
